"use client";

import { useState } from "react";
import { createEmployee, deleteEmployee, updateEmployee } from "./actions";

export default function EmployeeManager({ startingEmployees }) {
  const [employees, setEmployees] = useState(startingEmployees);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [department, setDepartment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const visibleEmployees= employees.filter((e) => e.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="min-h-screen bg-white text-black p-10">
      <h1 className="text-3xl font-bold">Employee Manager</h1>
      <p className="mt-1 text-sm">Built by Benjamin Ndamukunda</p>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <input
          placeholder="Name"
          className="border p-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          placeholder="Role"
          className="border p-2"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        />
        <input
          placeholder="Department"
          className="border p-2"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        />
        <button
          onClick={async () => {
            if (name === "" || role === "" || department === "") {
              setError("Please fill in all three fields");
              return;
            }
            setError("");

            setSaving(true);

            try {
                if (editingId) {
                await updateEmployee(editingId, name, role, department);

                setEmployees(employees.map((e) => {
                  if (e._id === editingId) {
                    return { _id: e._id, name: name, role: role, department: department };
                  }
                  return e;
                }));
                setEditingId(null);
              } else {
                const saved = await createEmployee(name, role, department);
                setEmployees([...employees, saved]);
              }

              setName("");
              setRole("");
              setDepartment("");
            } catch {
              setError("An error occurred while saving. Please try again.");
            }
            setSaving(false);
          }}
          className="border p-2 bg-[darkblue] text-white"
          disabled={saving}
        >
          {saving ? "Saving..." : editingId ? "Save Changes" : "Add Employee"}
        </button>
      </div>
      {error && <p className="mt-2 text-red-600">{error}</p>}
      <input
        placeholder="Search by name"
        className="mt-6 border p-2 w-full"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        />
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse">

          <thead>
            <tr className="bg-[darkblue] text-white text-left">
              <th className="p-3">Name</th>
              <th className="p-3">Role</th>
              <th className="p-3">Department</th>
              <th className="p-3"></th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {visibleEmployees.map((employee) => (
              <tr key={employee._id} className="border-b border-zinc-200">
                <td className="p-3">{employee.name}</td>
                <td className="p-3">{employee.role}</td>
                <td className="p-3">{employee.department}</td>
                <td className="p-3">
                  <button
                    onClick={async () => {
                      await deleteEmployee(employee._id);
                      setEmployees(employees.filter((e) => e._id !== employee._id));
                    }}
                    className="text-red-600"
                  >
                    Delete</button>
                </td>
                <td className="p-3">
                  <button
                    onClick={() => {
                      setEditingId(employee._id);
                      setName(employee.name);
                      setRole(employee.role);
                      setDepartment(employee.department);
                    }}
                    className="text-blue-600"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visibleEmployees.length === 0 && (
          <p className="mt-4 text-zinc-500">
            {employees.length === 0 ?
            "No employees yet. Add one above."
            : "No employees match your search."}
          </p>
        )}
      </div>
    </main>
  );
}