
import { useEffect, useMemo, useState, type FormEvent } from "react";

import {
  Plus,
  Users,
  UserCheck,
  UserX,
  UserRoundCog,
  Search,
  Filter,
  Mail,
  KeyRound,
  Copy,
  Check,
  MoreHorizontal,
  Power,
  X,
} from "lucide-react";

import {
  getUsers,
  createUser,
  updateUserStatus,
  type UserAccount,
  type CreatedUser,
  type UserRole,
} from "../services/users";

type StatusFilter = "All" | "Active" | "Inactive";

function UserManagement() {
  const [users, setUsers] = useState<UserAccount[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("Employee");

  const [createdUser, setCreatedUser] = useState<CreatedUser | null>(null);
  const [copied, setCopied] = useState(false);

  const [userToChangeStatus, setUserToChangeStatus] =
    useState<UserAccount | null>(null);

  const [openActionId, setOpenActionId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [createError, setCreateError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all user accounts.
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getUsers();
      setUsers(data);
    } catch {
      setError("Could not load user accounts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Account summary.
  const activeCount = users.filter((user) => user.is_active).length;
  const inactiveCount = users.filter((user) => !user.is_active).length;

  const managerCount = users.filter(
    (user) => user.role === "Manager"
  ).length;

  const employeeCount = users.filter(
    (user) => user.role === "Employee"
  ).length;

  // Search and filter accounts.
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        user.username.toLowerCase().includes(searchText) ||
        user.email.toLowerCase().includes(searchText) ||
        user.role.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && user.is_active) ||
        (statusFilter === "Inactive" && !user.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [users, search, statusFilter]);

  // Open a fresh account creation form.
  const handleOpenCreateModal = () => {
    setUsername("");
    setEmail("");
    setRole("Employee");
    setCreateError("");
    setShowCreateModal(true);
  };

  // Create a Manager or Employee account.
  const handleCreateUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setCreateError("");
    setSuccess("");

    try {
      const newUser = await createUser({
        username: username.trim(),
        email: email.trim(),
        role,
      });

      setCreatedUser(newUser);
      setCopied(false);
      setShowCreateModal(false);
      setSuccess("User account created successfully!");

      await fetchUsers();
    } catch (error: any) {
      setCreateError(
        error.response?.data?.detail ||
          "Could not create the account. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open the account status confirmation.
  const handleStatusChange = (user: UserAccount) => {
    setOpenActionId(null);
    setUserToChangeStatus(user);
    setStatusError("");
  };

  // Update account status after confirmation.
  const confirmStatusChange = async () => {
    if (!userToChangeStatus) return;

    const nextStatus = !userToChangeStatus.is_active;

    setSavingStatus(true);
    setStatusError("");

    try {
      await updateUserStatus(userToChangeStatus.id, nextStatus);

      setUsers((previous) =>
        previous.map((item) =>
          item.id === userToChangeStatus.id
            ? { ...item, is_active: nextStatus }
            : item
        )
      );

      setSuccess(
        `${userToChangeStatus.username}'s account is now ${
          nextStatus ? "Active" : "Inactive"
        }.`
      );

      setUserToChangeStatus(null);
    } catch (error: any) {
      setStatusError(
        error.response?.data?.detail ||
          "Could not update account status."
      );
    } finally {
      setSavingStatus(false);
    }
  };

  // Copy the generated temporary password.
  const handleCopyPassword = async () => {
    if (!createdUser) return;

    try {
      await navigator.clipboard.writeText(
        createdUser.temporary_password
      );
      setCopied(true);
    } catch {
      setError("Could not copy the password. Please copy it manually.");
    }
  };

  const statusClass = (active: boolean) =>
    active
      ? "bg-[#E6EDE2] text-[#496449]"
      : "bg-[#F8DFE1] text-[#A34D5D]";

  const inputClass =
    "w-full border border-[#E9DFDA] bg-white px-3 py-2.5 text-sm text-[#514354] outline-none transition-colors focus:border-[#9A789F]";

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A789F]">
            Administration
          </p>

          <h1 className="mt-2 font-serif text-4xl italic text-[#514354]">
            User Management
          </h1>

          <p className="mt-1 text-sm text-[#897A8D]">
            Manage login accounts and workspace access.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-[#514354] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#66566A]"
        >
          <Plus size={16} />
          Create User
        </button>
      </section>

      {/* Account overview cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

        <div className="flex items-center justify-between border border-[#D7C4DB] bg-[#E8DCEB] p-4">
          <div>
            <p className="text-xs font-medium text-[#76577D]">
              Total accounts
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
              {users.length}
            </p>
            <p className="mt-1 font-serif text-sm italic text-[#806D82]">
              Registered user accounts
            </p>
          </div>
          <Users size={19} strokeWidth={1.7} className="text-[#76577D]" />
        </div>

        <div className="flex items-center justify-between border border-[#C7D8C5] bg-[#DFE9DE] p-4">
          <div>
            <p className="text-xs font-medium text-[#57745A]">
              Active accounts
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
              {activeCount}
            </p>
            <p className="mt-1 font-serif text-sm italic text-[#6E856E]">
              Currently enabled
            </p>
          </div>
          <UserCheck size={19} strokeWidth={1.7} className="text-[#57745A]" />
        </div>

        <div className="flex items-center justify-between border border-[#E4C9C1] bg-[#F1DFDA] p-4">
          <div>
            <p className="text-xs font-medium text-[#A36F67]">
              Inactive accounts
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
              {inactiveCount}
            </p>
            <p className="mt-1 font-serif text-sm italic text-[#A36F67]">
              Access disabled
            </p>
          </div>
          <UserX size={19} strokeWidth={1.7} className="text-[#A36F67]" />
        </div>

        <div className="flex items-center justify-between border border-[#E3D3B6] bg-[#F1E7D4] p-4">
          <div>
            <p className="text-xs font-medium text-[#987746]">
              Team accounts
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#514354]">
              {managerCount + employeeCount}
            </p>
            <p className="mt-1 font-serif text-sm italic text-[#8D795A]">
              {managerCount} Managers · {employeeCount} Employees
            </p>
          </div>
          <UserRoundCog size={19} strokeWidth={1.7} className="text-[#987746]" />
        </div>

      </section>

      {/* Success and error messages */}
      {error && (
        <div className="border border-[#E4C9C1] bg-[#F1DFDA] px-5 py-3 text-sm text-[#A36F67]">
          {error}
        </div>
      )}

      {success && (
        <div className="border border-[#C7D8C5] bg-[#DFE9DE] px-5 py-3 text-sm text-[#57745A]">
          {success}
        </div>
      )}

      {/* Newly created account credentials */}
      {createdUser && (
        <section className="border border-[#E3D3B6] bg-[#F1E7D4] p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#987746]">
                Account created successfully
              </p>

              <h2 className="mt-1 font-serif text-2xl italic text-[#514354]">
                {createdUser.username}
              </h2>

              <p className="mt-1 text-sm text-[#8D795A]">
                {createdUser.email} · {createdUser.role}
              </p>
            </div>

            <div className="sm:min-w-[280px]">
              <p className="mb-2 text-xs font-medium text-[#80653F]">
                Temporary password
              </p>

              <div className="flex items-center gap-2 border border-[#E3D3B6] bg-white px-3 py-2.5">
                <KeyRound size={16} className="shrink-0 text-[#987746]" />

                <code className="flex-1 break-all text-sm font-semibold text-[#514354]">
                  {createdUser.temporary_password}
                </code>

                <button
                  type="button"
                  onClick={handleCopyPassword}
                  title="Copy temporary password"
                  className="shrink-0 p-1.5 text-[#80653F] hover:bg-[#F1E7D4]"
                >
                  {copied ? <Check size={17} /> : <Copy size={17} />}
                </button>
              </div>

              {copied && (
                <p className="mt-1 text-xs text-[#57745A]">
                  Password copied.
                </p>
              )}
            </div>
          </div>

          <p className="mt-4 border-t border-[#E3D3B6] pt-3 text-xs leading-5 text-[#80653F]">
            Share this password securely. The user must change it after
            their first login. It will not be available again after
            refreshing or leaving this page.
          </p>
        </section>
      )}

      {/* User directory */}
      <section className="border border-[#EADDE8] bg-white p-4 sm:p-5">

        <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-serif text-3xl italic text-[#514354]">
              User directory
            </h2>

            <p className="mt-1 text-sm text-[#897A8D]">
              Browse accounts and manage their access status.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
            <div className="relative min-w-0 flex-1 xl:w-[360px]">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#76577D]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by username, email or role..."
                className="w-full border border-[#EAD5E7] bg-white py-3 pl-10 pr-3 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
              />
            </div>

            <div className="relative sm:w-40">
              <Filter
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#76577D]"
              />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="w-full appearance-none border border-[#EAD5E7] bg-white py-3 pl-9 pr-3 text-sm text-[#514354] outline-none focus:border-[#9A789F]"
              >
                <option value="All">All statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-[#897A8D]">
            Loading user accounts...
          </div>
        ) : error && users.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#A36F67]">
            Could not load user accounts.
            <button
              type="button"
              onClick={fetchUsers}
              className="ml-2 font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center">
            <Users
              size={28}
              strokeWidth={1.5}
              className="mx-auto mb-3 text-[#B5A6B9]"
            />
            <p className="text-sm font-medium text-[#514354]">
              No matching user accounts found
            </p>
            <p className="mt-1 text-xs text-[#897A8D]">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#F1E6EF] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#76577D]">
                    <th className="px-5 py-4">User</th>
                    <th className="px-4 py-4">Role</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4">Account ID</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((account) => (
                    <tr
                      key={account.id}
                      className="border-b border-[#F0E5EE] transition-colors hover:bg-[#FCF9FC]"
                    >
                      <td className="px-3 py-4 sm:px-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A46B91] text-sm font-semibold text-white">
                            {account.username.slice(0, 2).toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#514354]">
                              {account.username}
                            </p>

                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#897A8D]">
                              <Mail size={12} />
                              {account.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-sm text-[#514354]">
                        {account.role}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${statusClass(account.is_active)}`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              account.is_active
                                ? "bg-[#496449]"
                                : "bg-[#A34D5D]"
                            }`}
                          />
                          {account.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm tabular-nums text-[#897A8D]">
                        #{account.id}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center">
                          {account.role !== "Admin" && (
                            <div className="relative">
                              <button
                                type="button"
                                aria-label="More account actions"
                                aria-expanded={openActionId === account.id}
                                onClick={() =>
                                  setOpenActionId(
                                    openActionId === account.id
                                      ? null
                                      : account.id
                                  )
                                }
                                className="flex h-9 w-9 items-center justify-center bg-[#F7EDF4] text-[#76577D] transition-colors hover:bg-[#EADBE8]"
                              >
                                <MoreHorizontal size={18} />
                              </button>

                              {openActionId === account.id && (
                                <div className="absolute right-0 top-full z-30 mt-2 w-48 border border-[#E9DFDA] bg-white p-1 shadow-lg">
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange(account)}
                                    className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                                      account.is_active
                                        ? "text-[#A36F67] hover:bg-[#F9EFEC]"
                                        : "text-[#57745A] hover:bg-[#EFF5ED]"
                                    }`}
                                  >
                                    <Power size={14} />
                                    {account.is_active
                                      ? "Deactivate account"
                                      : "Activate account"}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex flex-col gap-2 border-t border-[#F0E5EE] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#514354]">
                Showing{" "}
                <span className="font-semibold">
                  {filteredUsers.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold">{users.length}</span>{" "}
                accounts
              </p>
            </div>
          </>
        )}
      </section>

      {/* Create account modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#302735]/50 p-4">
          <div className="w-full max-w-lg bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-[#EFE8F0] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl italic text-[#514354]">
                  Create user account
                </h2>
                <p className="mt-1 text-xs text-[#897A8D]">
                  Add a new Manager or Employee login.
                </p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setShowCreateModal(false)}
                className="p-2 text-[#897A8D] hover:bg-[#F8F5F2] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-5 p-6">

              <div>
                <label className="mb-2 block text-xs font-medium text-[#514354]">
                  Username *
                </label>
                <input
                  required
                  minLength={3}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Enter username"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-[#514354]">
                  Email address *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter email address"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-[#514354]">
                  Account role *
                </label>
                <select
                  value={role}
                  onChange={(event) =>
                    setRole(event.target.value as UserRole)
                  }
                  className={inputClass}
                >
                  <option value="Employee">Employee</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>

              <div className="border border-[#E3D3B6] bg-[#F1E7D4] p-3">
                <p className="text-xs leading-5 text-[#80653F]">
                  A temporary password will be generated automatically.
                  The user must change this password after their first login.
                </p>
              </div>

              {createError && (
                <p className="border border-[#E4C9C1] bg-[#F1DFDA] px-4 py-3 text-sm text-[#A36F67]">
                  {createError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#EFE8F0] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowCreateModal(false)}
                  className="border border-[#E9DFDA] px-5 py-2.5 text-sm text-[#756B7B] hover:bg-[#F8F5F2] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#514354] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#66566A] disabled:opacity-60"
                >
                  {saving ? "Creating account..." : "Create account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Account status confirmation */}
      {userToChangeStatus && (
        <div className="fixed inset-0 z-[125] flex items-center justify-center bg-[#302735]/50 p-4">
          <div className="w-full max-w-md bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-2xl italic text-[#514354]">
                Confirm status change
              </h2>

              <button
                type="button"
                disabled={savingStatus}
                onClick={() => setUserToChangeStatus(null)}
                className="p-2 text-[#897A8D] hover:bg-[#F8F5F2]"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm leading-6 text-[#756B7B]">
              Are you sure you want to{" "}
              <span className="font-semibold text-[#514354]">
                {userToChangeStatus.is_active ? "deactivate" : "activate"}
              </span>{" "}
              the account belonging to{" "}
              <span className="font-semibold text-[#514354]">
                {userToChangeStatus.username}
              </span>
              ?
            </p>

            {statusError && (
              <p className="mt-4 border border-[#E4C9C1] bg-[#F1DFDA] px-3 py-2 text-sm text-[#A36F67]">
                {statusError}
              </p>
            )}

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                disabled={savingStatus}
                onClick={() => setUserToChangeStatus(null)}
                className="border border-[#E9DFDA] px-4 py-2.5 text-sm text-[#756B7B] hover:bg-[#F8F5F2]"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={savingStatus}
                onClick={confirmStatusChange}
                className="bg-[#514354] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#66566A] disabled:opacity-60"
              >
                {savingStatus ? "Updating..." : "Confirm change"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserManagement;
