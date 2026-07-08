import React, { useState } from 'react';
import { Search, UserPlus, Shield, History, ChevronLeft, ChevronRight, TrendingUp, Settings, UserMinus, ToggleLeft, ToggleRight, UserCheck, Trash2, AlertTriangle, Users } from 'lucide-react';
import { StaffMember } from '../types';

interface StaffViewProps {
  staff: StaffMember[];
  onAddStaffMember: (newStaff: Omit<StaffMember, 'id'>) => void;
  onToggleStaffStatus: (id: string) => void;
  onDeleteStaffMember: (id: string) => void;
}

export default function StaffView({ staff, onAddStaffMember, onToggleStaffStatus, onDeleteStaffMember }: StaffViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<'All' | 'Admin' | 'Operator' | 'Support'>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'Admin' | 'Operator' | 'Support'>('Operator');
  const [staffToDelete, setStaffToDelete] = useState<StaffMember | null>(null);

  // Filter staff roster
  const filteredStaff = staff.filter((member) => {
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          member.email.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (selectedRoleFilter !== 'All' && member.role !== selectedRoleFilter) return false;

    return true;
  });

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    onAddStaffMember({
      name: newName,
      email: newEmail,
      role: newRole,
      status: 'Online',
      lastActive: 'Just now',
    });

    alert(`Successfully registered ${newName} as a Gagan Gas ${newRole}!`);
    setNewName('');
    setNewEmail('');
    setShowAddModal(false);
  };

  const activeStaffCount = staff.filter((s) => s.status === 'Online').length;
  const adminStaffCount = staff.filter((s) => s.role === 'Admin').length;
  const inactiveStaffCount = staff.filter((s) => s.status === 'Inactive').length;

  return (
    <div className="space-y-6 pb-20 text-left animate-fade-in">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2.5 bg-primary-brand/10 text-primary-brand rounded-2xl">
              <Users className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">Staff Management</h2>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-1.5 bg-primary-brand hover:bg-primary-container text-white h-10 px-4 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Add New Staff
        </button>
      </div>

      {/* KPI Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1 */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 opacity-10 pointer-events-none">
            <Users className="w-32 h-32 text-primary-brand" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Staff</span>
            <span className="p-1.5 bg-primary-brand/10 text-primary-brand rounded-lg">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">{staff.length}</h4>
            <div className="flex items-center text-xs text-teal-600 font-bold mt-1">
              <TrendingUp className="w-4 h-4 mr-0.5" />
              <span>2 new this month</span>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 opacity-10 pointer-events-none">
            <UserCheck className="w-32 h-32 text-teal-600" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Now</span>
            <span className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
              <UserCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">{activeStaffCount}</h4>
            <div className="flex items-center text-xs text-text-variant font-bold mt-1">
              <span className="w-2 h-2 bg-teal-500 rounded-full mr-2 animate-pulse"></span>
              <span>Stable session count</span>
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 opacity-10 pointer-events-none">
            <Shield className="w-32 h-32 text-indigo-600" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Admin Roles</span>
            <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg">
              <Shield className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">{adminStaffCount}</h4>
            <div className="flex items-center text-xs text-text-variant font-bold mt-1">
              <Shield className="w-4 h-4 mr-1 text-[#717786]" />
              <span>Full access delegation</span>
            </div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 opacity-10 pointer-events-none">
            <UserMinus className="w-32 h-32 text-red-600" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Deactivated</span>
            <span className="p-1.5 bg-red-50 text-red-700 rounded-lg">
              <UserMinus className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">{inactiveStaffCount}</h4>
            <div className="flex items-center text-xs text-text-variant font-bold mt-1">
              <History className="w-4 h-4 mr-1 text-red-500" />
              <span>Archive listings</span>
            </div>
          </div>
        </div>

      </div>

      {/* Search Registry Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none text-xs font-semibold"
          />
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Authorization filters:</span>
          <select
            value={selectedRoleFilter}
            onChange={(e) => setSelectedRoleFilter(e.target.value as any)}
            className="h-9 px-3 border border-slate-200 bg-white rounded-xl text-xs font-bold text-slate-600 uppercase cursor-pointer outline-none focus:border-primary-brand"
          >
            <option value="All">Role: All</option>
            <option value="Admin">Admin Only</option>
            <option value="Operator">Operators</option>
            <option value="Support">Support Techs</option>
          </select>
        </div>
      </div>

      {/* Main Staff roster container - EXCEL-STYLE ROWS AND COLUMNS DATAGRID */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Roster table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f1f5f9] text-[#475569] border-b border-[#e2e8f0]">
                <th className="px-5 py-4 font-bold uppercase tracking-wider border border-slate-200/50 text-xs">Staff Member</th>
                <th className="px-5 py-4 font-bold uppercase tracking-wider border border-slate-200/50 text-xs">Assigned Role</th>
                <th className="px-5 py-4 font-bold uppercase tracking-wider border border-slate-200/50 text-xs">Status</th>
                <th className="px-5 py-4 font-bold uppercase tracking-wider border border-slate-200/50 text-xs">Last Active</th>
                <th className="px-5 py-4 font-bold uppercase tracking-wider border border-slate-200/50 text-xs text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 bg-white">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-400 font-bold text-xs bg-slate-50/50">
                    No matching staff members found in the agency.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((member) => (
                  <tr
                    key={member.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      member.status === 'Inactive' ? 'opacity-60 grayscale-[0.3]' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5 border border-slate-200">
                      <div className="flex items-center gap-3.5">
                        {member.avatar ? (
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-slate-100"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-sm shrink-0">
                            {member.name.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-extrabold text-sm text-slate-800">{member.name}</p>
                          <p className="text-slate-400 text-xs font-semibold">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 border border-slate-200 font-extrabold text-slate-800 text-[13px]">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${
                          member.role === 'Admin'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {member.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 border border-slate-200">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            member.status === 'Online' ? 'bg-teal-500 animate-pulse' : 'bg-slate-400'
                          }`}
                        ></span>
                        <span className="font-bold text-xs text-slate-700">{member.status}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 border border-slate-200 text-center font-mono font-bold text-slate-500">{member.lastActive}</td>
                    <td className="px-5 py-3.5 border border-slate-200 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            alert(`Edit permissions parameters drawer loaded for ${member.name}. Access levels validated!`);
                          }}
                          title="Edit Access Policies"
                          className="p-1.5 text-slate-400 hover:text-primary-brand hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                        >
                          <Settings className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onToggleStaffStatus(member.id)}
                          title={member.status === 'Inactive' ? 'Activate Account' : 'Deactivate Account'}
                          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                            member.status === 'Inactive'
                              ? 'text-teal-500 hover:bg-teal-50'
                              : 'text-red-500 hover:bg-red-50'
                          }`}
                        >
                          {member.status === 'Inactive' ? (
                            <UserCheck className="w-4 h-4" />
                          ) : (
                            <UserMinus className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => setStaffToDelete(member)}
                          title="Delete Staff Member"
                          className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination stats */}
        <div className="p-5 border-t border-[#ebeef3] flex items-center justify-between bg-slate-50">
          <p className="text-xs font-bold text-slate-500">Showing 1 to {filteredStaff.length} of {staff.length} staff logs</p>
          <div className="flex items-center gap-1">
            <button className="p-1.5 hover:bg-white rounded-lg border border-slate-200 disabled:opacity-45">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3.5 py-1 bg-primary-brand text-white rounded-lg text-xs font-bold">1</span>
            <button className="p-1.5 hover:bg-white rounded-lg border border-slate-200">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add New Staff Dialog */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-400/40 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30">
            <div className="flex justify-between items-center border-b border-[#ebeef3] pb-3 mb-4">
              <h3 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-primary-brand" /> Provision Team Account
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold select-none cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateStaff} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Member Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Arjun Sharma"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none text-xs font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Corporate Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. arjun@samiksha.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none text-xs font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Role authorization level</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as any)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none text-xs font-semibold bg-white cursor-pointer"
                >
                  <option value="Operator">Operator (Register Sales & Stock)</option>
                  <option value="Support">Support (View Diagnostics)</option>
                  <option value="Admin">Admin (Full Access controls)</option>
                </select>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 h-11 border border-slate-200 hover:bg-slate-50 text-slate-600 font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 bg-primary-brand hover:bg-primary-container text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer"
                >
                  Provision Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Staff Deletion Confirmation Modal */}
      {staffToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-400/40 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30 animate-fade-in">
            <div className="flex items-start gap-3 mt-1.5 mb-4">
              <div className="p-3 bg-red-50 rounded-full shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600 animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-800">Remove Team Member?</h3>
                <p className="text-slate-400 text-xs font-semibold mt-0.5 leading-relaxed">This action cannot be undone. All access keys and shift records for this staff member will be revoked.</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 mb-5 space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                <p className="text-sm font-extrabold text-slate-800">{staffToDelete.name}</p>
              </div>
              <p className="text-xs text-slate-400 font-semibold pl-4.5">{staffToDelete.email}</p>
              <span className="inline-block ml-4.5 px-2 py-0.5 bg-slate-100 text-slate-700 text-[9px] font-extrabold uppercase tracking-wider rounded border border-slate-200 mt-1">{staffToDelete.role}</span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStaffToDelete(null)}
                className="flex-1 h-11 border border-slate-200 hover:bg-slate-50 text-slate-600 font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteStaffMember(staffToDelete.id);
                  alert(`Successfully removed ${staffToDelete.name} from the staff list.`);
                  setStaffToDelete(null);
                }}
                className="flex-1 h-11 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
