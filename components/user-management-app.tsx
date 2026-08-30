"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  USER_STATUSES,
  USER_TYPES,
  type UserStatusValue,
  type UserTypeValue,
} from "@/lib/constants";
import type { UserRecord } from "@/lib/types";

type TabValue = "add" | "search";

type SearchFilters = {
  name: string;
  type: string;
  status: string;
};

type EditFormState = {
  id: string;
  name: string;
  type: UserTypeValue;
  status: UserStatusValue;
};

function generateDraftId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return "00000000-0000-4000-8000-000000000000";
}

export function UserManagementApp() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabValue>("add");
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    name: "",
    type: "",
    status: "",
  });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pageMessage, setPageMessage] = useState("");
  const [pageError, setPageError] = useState("");
  const [draftId, setDraftId] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState<UserTypeValue>("general");
  const [status, setStatus] = useState<UserStatusValue>("active");
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState<EditFormState | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setDraftId(generateDraftId());
  }, []);

  async function loadUsers(filters: SearchFilters) {
    setIsLoadingUsers(true);
    setPageError("");

    try {
      const params = new URLSearchParams();

      if (filters.name.trim()) {
        params.set("name", filters.name.trim());
      }

      if (filters.type) {
        params.set("type", filters.type);
      }

      if (filters.status) {
        params.set("status", filters.status);
      }

      const response = await fetch(`/api/users?${params.toString()}`, {
        cache: "no-store",
      });

      const data = (await response.json()) as {
        users?: UserRecord[];
        message?: string;
      };

      if (!response.ok) {
        setPageError(data.message ?? "Unable to load users.");
        setUsers([]);
        return;
      }

      setUsers(data.users ?? []);
    } catch {
      setPageError("Unable to load users.");
      setUsers([]);
    } finally {
      setIsLoadingUsers(false);
    }
  }

  useEffect(() => {
    void loadUsers(searchFilters);
  }, [searchFilters]);

  const selectedUsers = useMemo(
    () => users.filter((user) => selectedIds.includes(user.id)),
    [selectedIds, users]
  );

  function resetAddForm() {
    setDraftId(generateDraftId());
    setName("");
    setType("general");
    setStatus("active");
  }

  async function handleAddUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageMessage("");
    setPageError("");
    setIsSaving(true);

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: draftId,
          name,
          type,
          status,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        setPageError(data.message ?? "Unable to save user.");
        return;
      }

      setPageMessage("User saved successfully.");
      resetAddForm();
      await loadUsers(searchFilters);
    } catch {
      setPageError("Unable to save user.");
    } finally {
      setIsSaving(false);
    }
  }

  function toggleSelection(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id]
    );
  }

  function openEditForSelection() {
    setPageMessage("");
    setPageError("");

    if (selectedUsers.length !== 1) {
      setEditForm(null);
      setPageError("Select exactly one user to edit.");
      return;
    }

    const user = selectedUsers[0];

    setEditForm({
      id: user.id,
      name: user.name,
      type: user.type,
      status: user.status,
    });
  }

  async function handleUpdateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editForm) {
      return;
    }

    setIsUpdating(true);
    setPageMessage("");
    setPageError("");

    try {
      const response = await fetch(`/api/users/${editForm.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: editForm.name,
          type: editForm.type,
          status: editForm.status,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        setPageError(data.message ?? "Unable to update user.");
        return;
      }

      setPageMessage("User updated successfully.");
      setEditForm(null);
      await loadUsers(searchFilters);
    } catch {
      setPageError("Unable to update user.");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDeleteSelected() {
    setPageMessage("");
    setPageError("");

    if (selectedIds.length === 0) {
      setPageError("Select at least one user to delete.");
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch("/api/users", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ids: selectedIds,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        message?: string;
        deletedCount?: number;
      };

      if (!response.ok) {
        setPageError(data.message ?? "Unable to delete selected users.");
        return;
      }

      setPageMessage(`${data.deletedCount ?? 0} user(s) deleted successfully.`);
      setSelectedIds([]);
      setEditForm(null);
      await loadUsers(searchFilters);
    } catch {
      setPageError("Unable to delete selected users.");
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleLogout() {
    setPageMessage("");
    setPageError("");
    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/logout", {
        method: "POST",
      });

      if (!response.ok) {
        setPageError("Unable to logout right now.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setPageError("Unable to logout right now.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-teal-700">Authenticated area</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
              User Management
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Add users, search users, edit one selected user, and delete selected
              user(s).
            </p>
          </div>

          <div className="flex flex-col gap-3 md:items-end">
            <div className="grid gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 sm:grid-cols-2">
              <div>
                <span className="font-medium text-slate-900">Allowed type values:</span>{" "}
                general, admin, vendor
              </div>
              <div>
                <span className="font-medium text-slate-900">
                  Allowed status values:
                </span>{" "}
                active, inactive
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </header>

      {(pageMessage || pageError) && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm ${
            pageError
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {pageError || pageMessage}
        </div>
      )}

      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 pt-4 sm:px-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("add")}
              className={`rounded-t-2xl px-4 py-3 text-sm font-medium transition ${
                activeTab === "add"
                  ? "bg-teal-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Add User
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("search")}
              className={`rounded-t-2xl px-4 py-3 text-sm font-medium transition ${
                activeTab === "search"
                  ? "bg-teal-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Search User
            </button>
          </div>
        </div>

        {activeTab === "add" ? (
          <div className="p-4 sm:p-6">
            <form className="grid gap-4 lg:grid-cols-2" onSubmit={handleAddUser}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Id (generated)
                </label>
                <input
                  readOnly
                  value={draftId}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                  placeholder="Enter unique user name"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Type
                </label>
                <select
                  value={type}
                  onChange={(event) => setType(event.target.value as UserTypeValue)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                >
                  {USER_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as UserStatusValue)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                >
                  {USER_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-start lg:col-span-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-w-36 items-center justify-center rounded-xl bg-teal-700 px-5 py-3 font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSaving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-6 p-4 sm:p-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Search by name
                </label>
                <input
                  value={searchFilters.name}
                  onChange={(event) =>
                    setSearchFilters((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                  placeholder="Type a name"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Search by type
                </label>
                <select
                  value={searchFilters.type}
                  onChange={(event) =>
                    setSearchFilters((current) => ({
                      ...current,
                      type: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                >
                  <option value="">All</option>
                  {USER_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Search by status
                </label>
                <select
                  value={searchFilters.status}
                  onChange={(event) =>
                    setSearchFilters((current) => ({
                      ...current,
                      status: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                >
                  <option value="">All</option>
                  {USER_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={openEditForSelection}
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Edit selected
              </button>

              <button
                type="button"
                onClick={handleDeleteSelected}
                disabled={isDeleting}
                className="inline-flex items-center justify-center rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isDeleting ? "Deleting..." : "Delete selected"}
              </button>
            </div>

            {editForm && (
              <form
                onSubmit={handleUpdateUser}
                className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:grid-cols-3"
              >
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Name
                  </label>
                  <input
                    value={editForm.name}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current
                          ? {
                              ...current,
                              name: event.target.value,
                            }
                          : current
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Type
                  </label>
                  <select
                    value={editForm.type}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current
                          ? {
                              ...current,
                              type: event.target.value as UserTypeValue,
                            }
                          : current
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                  >
                    {USER_TYPES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current
                          ? {
                              ...current,
                              status: event.target.value as UserStatusValue,
                            }
                          : current
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                  >
                    {USER_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-3 lg:col-span-3">
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isUpdating ? "Updating..." : "Save changes"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditForm(null)}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Select
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Id
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Type
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 bg-white">
                    {isLoadingUsers ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-6 text-center text-sm text-slate-500"
                        >
                          Loading users...
                        </td>
                      </tr>
                    ) : users.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-6 text-center text-sm text-slate-500"
                        >
                          No matching users found.
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user.id}>
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(user.id)}
                              onChange={() => toggleSelection(user.id)}
                              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                            />
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">
                            {user.id}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-900">
                            {user.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">
                            {user.type}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">
                            {user.status}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}