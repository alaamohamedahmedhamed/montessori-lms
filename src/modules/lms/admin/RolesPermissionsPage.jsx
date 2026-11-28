import { useEffect, useMemo, useState } from 'react';
import { usePlatform } from '../../../data/platformStore';
import {
  MODULE_LABELS,
  createCustomRole,
  deleteCustomRole,
  fetchRbacBundle,
  setUserPermissionOverride,
  testServerPermission,
  toggleRolePermission,
  updateUserRoleRemote
} from '../services/rbacService';

export default function RolesPermissionsPage() {
  const { currentUser } = usePlatform();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [rolePermissions, setRolePermissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [userPermissions, setUserPermissions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [subTab, setSubTab] = useState('matrix'); // matrix | users | audit
  const [moduleFilter, setModuleFilter] = useState('all');
  const [selectedRoleKey, setSelectedRoleKey] = useState('course_manager');
  const [selectedUserId, setSelectedUserId] = useState('');

  const [newRoleForm, setNewRoleForm] = useState({
    key: '',
    name_ar: '',
    name_en: '',
    description_ar: ''
  });
  const [isCreatingRole, setIsCreatingRole] = useState(false);
  const [serverTestKey, setServerTestKey] = useState('courses.delete');
  const [serverTestResult, setServerTestResult] = useState(null);

  async function loadAll() {
    setLoading(true);
    setErrorMsg('');
    const res = await fetchRbacBundle();
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setRoles(res.roles);
    setPermissions(res.permissions);
    setRolePermissions(res.rolePermissions);
    setUsers(res.users);
    setUserPermissions(res.userPermissions);
    setAuditLogs(res.auditLogs);

    if (!selectedUserId && res.users.length > 0) {
      const firstOther = res.users.find((u) => u.user_id !== currentUser?.id) || res.users[0];
      setSelectedUserId(firstOther.user_id);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rolePermSet = useMemo(() => {
    const set = new Set();
    rolePermissions.forEach((rp) => set.add(`${rp.role_key}::${rp.permission_key}`));
    return set;
  }, [rolePermissions]);

  const filteredPermissions = useMemo(() => {
    if (moduleFilter === 'all') return permissions;
    return permissions.filter((p) => p.module === moduleFilter);
  }, [permissions, moduleFilter]);

  const selectedUser = useMemo(
    () => users.find((u) => u.user_id === selectedUserId) || null,
    [users, selectedUserId]
  );

  const selectedUserOverrides = useMemo(() => {
    const map = new Map();
    userPermissions
      .filter((up) => up.user_id === selectedUserId && !up.scope_course_id)
      .forEach((up) => map.set(up.permission_key, up.effect));
    return map;
  }, [userPermissions, selectedUserId]);

  async function handleToggleRolePerm(roleKey, permKey) {
    if (roleKey === 'super_admin') return;
    setErrorMsg('');
    setStatusMsg('');

    const exists = rolePermSet.has(`${roleKey}::${permKey}`);
    const res = await toggleRolePermission(roleKey, permKey, !exists);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setStatusMsg(`تم تحديث صلاحية "${permKey}" للدور "${roleKey}" على الخادم.`);
    await loadAll();
  }

  async function handleCreateRole(event) {
    event.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    setIsCreatingRole(true);

    const res = await createCustomRole(newRoleForm);
    setIsCreatingRole(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setNewRoleForm({ key: '', name_ar: '', name_en: '', description_ar: '' });
    setSelectedRoleKey(res.role.key);
    setStatusMsg(`تم إنشاء الدور الجديد "${res.role.name_ar}" بنجاح.`);
    await loadAll();
  }

  async function handleDeleteRole(role) {
    if (role.is_system) return;
    setErrorMsg('');
    setStatusMsg('');
    const res = await deleteCustomRole(role.key);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setStatusMsg(`تم حذف الدور "${role.name_ar}".`);
    if (selectedRoleKey === role.key) setSelectedRoleKey('admin');
    await loadAll();
  }

  async function handleChangeUserRole(nextRoleKey) {
    if (!selectedUser) return;
    if (selectedUser.user_id === currentUser?.id) {
      setErrorMsg('لأسباب أمنية (Least Privilege)، لا يمكنك تعديل دور حسابك الشخصي.');
      return;
    }

    const matchedRole = roles.find((r) => r.key === nextRoleKey);
    const res = await updateUserRoleRemote(
      selectedUser.user_id,
      nextRoleKey,
      matchedRole?.name_ar || nextRoleKey
    );

    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setStatusMsg(`تم تحديث دور "${selectedUser.name}" إلى "${matchedRole?.name_ar || nextRoleKey}".`);
    await loadAll();
  }

  async function handleOverrideUserPerm(permKey, effect) {
    if (!selectedUser) return;
    if (selectedUser.user_id === currentUser?.id) {
      setErrorMsg('لأسباب أمنية، لا يمكنك تعديل استثناءات صلاحيات حسابك الشخصي.');
      return;
    }

    setErrorMsg('');
    setStatusMsg('');
    const res = await setUserPermissionOverride(selectedUser.user_id, permKey, effect);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }

    setStatusMsg(`تم حفظ تخصيص الصلاحية "${permKey}" للمستخدم "${selectedUser.name}".`);
    await loadAll();
  }

  async function handleRunServerTest() {
    setServerTestResult(null);
    const res = await testServerPermission(serverTestKey);
    setServerTestResult(res);
  }

  if (loading) {
    return (
      <div className="admin-section-card empty-state">
        <p>جاري تحميل مصفوفة الأدوار والصلاحيات من قاعدة البيانات...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-section-card">
        <div className="admin-toolbar" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: '0 0 0.25rem' }}>إدارة الأدوار والصلاحيات المتقدمة (RBAC)</h2>
            <p className="admin-article-meta" style={{ margin: 0 }}>
              جميع الصلاحيات مطبّقة مباشرة على الخادم عبر سياسات RLS ودالة{' '}
              <code dir="ltr">public.has_permission()</code>.
            </p>
          </div>

          <div className="category-filters">
            {[
              { id: 'matrix', label: `مصفوفة الأدوار (${roles.length})` },
              { id: 'users', label: `تخصيص صلاحيات المستخدمين (${users.length})` },
              { id: 'audit', label: `سجل العمليات وإثبات الخادم (${auditLogs.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`filter-btn ${subTab === tab.id ? 'active' : ''}`}
                onClick={() => setSubTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && <div className="editor-error-box">{errorMsg}</div>}
        {statusMsg && (
          <div className="admin-feedback-banner">
            <span>{statusMsg}</span>
            <button type="button" className="table-action-btn" onClick={() => setStatusMsg('')}>
              ✕
            </button>
          </div>
        )}

        {subTab === 'matrix' && (
          <>
            <div className="admin-stats-grid" style={{ marginBottom: '1.5rem' }}>
              {roles.map((role) => {
                const count = rolePermissions.filter((rp) => rp.role_key === role.key).length;
                const isSelected = selectedRoleKey === role.key;
                return (
                  <div
                    key={role.key}
                    className="admin-stat-card"
                    style={{
                      cursor: 'pointer',
                      borderColor: isSelected ? 'var(--primary-sage)' : undefined,
                      boxShadow: isSelected ? '0 0 0 2px var(--primary-sage-light)' : undefined
                    }}
                    onClick={() => setSelectedRoleKey(role.key)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <strong>{role.name_ar}</strong>
                      {!role.is_system && (
                        <button
                          type="button"
                          className="table-action-btn danger"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRole(role);
                          }}
                        >
                          حذف
                        </button>
                      )}
                    </div>
                    <span className="admin-article-meta" dir="ltr" style={{ display: 'block' }}>
                      {role.key}
                    </span>
                    <span className="mini-badge badge-ok" style={{ marginTop: '0.45rem' }}>
                      {count} صلاحية
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="admin-toolbar">
              <div className="category-filters">
                {Object.entries(MODULE_LABELS).map(([modKey, label]) => (
                  <button
                    key={modKey}
                    type="button"
                    className={`filter-btn ${moduleFilter === modKey ? 'active' : ''}`}
                    onClick={() => setModuleFilter(modKey)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="admin-article-meta">
                الدور المحدد للتعديل:{' '}
                <strong>{roles.find((r) => r.key === selectedRoleKey)?.name_ar}</strong>
              </span>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>القسم</th>
                    <th>الصلاحية</th>
                    <th>المفتاح (API Key)</th>
                    <th>مفعّلة لهذا الدور؟</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPermissions.map((perm) => {
                    const granted =
                      selectedRoleKey === 'super_admin' ||
                      rolePermSet.has(`${selectedRoleKey}::${perm.key}`);
                    return (
                      <tr key={perm.key}>
                        <td>
                          <span className="mini-badge badge-muted">
                            {MODULE_LABELS[perm.module] || perm.module}
                          </span>
                        </td>
                        <td>
                          <strong>{perm.label_ar}</strong>
                          <div className="admin-article-meta">{perm.label_en}</div>
                        </td>
                        <td>
                          <code dir="ltr">{perm.key}</code>
                        </td>
                        <td>
                          <label className="checkbox-row">
                            <input
                              type="checkbox"
                              checked={granted}
                              disabled={selectedRoleKey === 'super_admin'}
                              onChange={() => handleToggleRolePerm(selectedRoleKey, perm.key)}
                            />
                            <span>{granted ? 'مسموح' : 'غير مسموح'}</span>
                          </label>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <fieldset className="editor-fieldset" style={{ marginTop: '1.75rem' }}>
              <legend>+ إنشاء دور وظيفي جديد</legend>
              <form onSubmit={handleCreateRole} className="editor-grid-4">
                <div className="form-group">
                  <label>المعرّف الإنجليزي (Key)</label>
                  <input
                    type="text"
                    dir="ltr"
                    className="search-input"
                    placeholder="qa_reviewer"
                    value={newRoleForm.key}
                    onChange={(e) => setNewRoleForm((p) => ({ ...p, key: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>اسم الدور بالعربية</label>
                  <input
                    type="text"
                    className="search-input"
                    placeholder="مراجع جودة"
                    value={newRoleForm.name_ar}
                    onChange={(e) => setNewRoleForm((p) => ({ ...p, name_ar: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>اسم الدور بالإنجليزية</label>
                  <input
                    type="text"
                    dir="ltr"
                    className="search-input"
                    placeholder="QA Reviewer"
                    value={newRoleForm.name_en}
                    onChange={(e) => setNewRoleForm((p) => ({ ...p, name_en: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn-primary" disabled={isCreatingRole}>
                    {isCreatingRole ? 'جاري الإنشاء...' : 'إضافة الدور'}
                  </button>
                </div>
              </form>
            </fieldset>
          </>
        )}

        {subTab === 'users' && (
          <>
            <div className="editor-grid-2" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label htmlFor="rbac-user-select">اختر المستخدم لتخصيص صلاحياته</label>
                <select
                  id="rbac-user-select"
                  className="search-input"
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                >
                  {users.map((u) => (
                    <option key={u.user_id} value={u.user_id}>
                      {u.name || 'بدون اسم'} — ({u.role})
                      {u.user_id === currentUser?.id ? ' [حسابك الحالي]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {selectedUser && (
                <div className="form-group">
                  <label htmlFor="rbac-user-role">الدور الأساسي للمستخدم</label>
                  <select
                    id="rbac-user-role"
                    className="search-input"
                    value={selectedUser.role || 'student'}
                    disabled={selectedUser.user_id === currentUser?.id}
                    onChange={(e) => handleChangeUserRole(e.target.value)}
                  >
                    {roles.map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.name_ar} ({r.key})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {selectedUser && (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>الصلاحية</th>
                      <th>حالة الدور الموروثة</th>
                      <th>تخصيص لهذا المستخدم</th>
                      <th>النتيجة الفعلية على الخادم</th>
                    </tr>
                  </thead>
                  <tbody>
                    {permissions.map((perm) => {
                      const inherited =
                        selectedUser.role === 'super_admin' ||
                        rolePermSet.has(`${selectedUser.role}::${perm.key}`);
                      const override = selectedUserOverrides.get(perm.key) || 'inherit';
                      const effective =
                        override === 'deny' ? false : override === 'allow' ? true : inherited;

                      return (
                        <tr key={perm.key}>
                          <td>
                            <strong>{perm.label_ar}</strong>
                            <div className="admin-article-meta" dir="ltr">
                              {perm.key}
                            </div>
                          </td>
                          <td>
                            <span className={`mini-badge ${inherited ? 'badge-ok' : 'badge-muted'}`}>
                              {inherited ? 'مسموح بالدور' : 'غير مسموح بالدور'}
                            </span>
                          </td>
                          <td>
                            <select
                              className="search-input"
                              style={{ padding: '0.4rem 0.6rem', maxWidth: '190px' }}
                              value={override}
                              disabled={selectedUser.user_id === currentUser?.id}
                              onChange={(e) => handleOverrideUserPerm(perm.key, e.target.value)}
                            >
                              <option value="inherit">موروث من الدور</option>
                              <option value="allow">سماح إضافي (Allow)</option>
                              <option value="deny">منع صريح (Deny)</option>
                            </select>
                          </td>
                          <td>
                            <span
                              className={`status-pill ${
                                effective ? 'status-published' : 'status-draft'
                              }`}
                            >
                              {effective ? 'مسموح فعلياً' : 'ممنوع فعلياً'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {subTab === 'audit' && (
          <>
            <fieldset className="editor-fieldset" style={{ marginTop: 0 }}>
              <legend>اختبار فوري للصلاحية من جهة الخادم (PostgreSQL RPC)</legend>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                <select
                  className="search-input"
                  style={{ maxWidth: '320px' }}
                  value={serverTestKey}
                  onChange={(e) => setServerTestKey(e.target.value)}
                >
                  {permissions.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label_ar} ({p.key})
                    </option>
                  ))}
                </select>
                <button type="button" className="btn-primary" onClick={handleRunServerTest}>
                  اختبار من الخادم الآن
                </button>
                {serverTestResult && (
                  <span
                    className={`status-pill ${
                      serverTestResult.allowed ? 'status-published' : 'status-draft'
                    }`}
                  >
                    {serverTestResult.ok
                      ? serverTestResult.allowed
                        ? 'رد الخادم: مسموح (TRUE)'
                        : 'رد الخادم: مرفوض (FALSE)'
                      : `خطأ: ${serverTestResult.error}`}
                  </span>
                )}
              </div>
            </fieldset>

            <h3 style={{ margin: '1.25rem 0 0.75rem' }}>سجل عمليات المشرفين (Audit Logs)</h3>
            {auditLogs.length === 0 ? (
              <div className="empty-state">لا توجد عمليات مسجلة بعد.</div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>العملية</th>
                      <th>الهدف</th>
                      <th>التفاصيل</th>
                      <th>التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td>
                          <code dir="ltr">{log.action}</code>
                        </td>
                        <td>
                          {log.target_type}: <code dir="ltr">{log.target_id}</code>
                        </td>
                        <td>
                          <code dir="ltr">{JSON.stringify(log.details)}</code>
                        </td>
                        <td className="admin-article-meta">
                          {new Date(log.created_at).toLocaleString('ar-EG')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}