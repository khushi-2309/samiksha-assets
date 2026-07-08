import React, { useState, useEffect } from 'react';
import { Mail, Phone, ShieldCheck, Stars, Settings, ChevronRight, Lock, BellRing, Users, LogOut, Trash2, Database, Edit2, Check, X } from 'lucide-react';
import { ProfileState, StaffMember } from '../types';
import StaffView from './StaffView';

interface ProfileViewProps {
  profile: ProfileState | null;
  onUpdateProfile: (updated: ProfileState | null) => void;
  onLogout: () => void;
  onNavigateToTab: (tab: 'home' | 'inventory' | 'sales' | 'dues' | 'staff' | 'reports' | 'profile' | 'accessories') => void;
  onClearAllData: () => void;
  staff: StaffMember[];
  onAddStaffMember: (newStaff: Omit<StaffMember, 'id'>) => void;
  onToggleStaffStatus: (id: string) => void;
  onDeleteStaffMember: (id: string) => void;
  initialSubTab?: 'info' | 'staff';
}

export default function ProfileView({ 
  profile, 
  onUpdateProfile, 
  onLogout, 
  onNavigateToTab, 
  onClearAllData,
  staff,
  onAddStaffMember,
  onToggleStaffStatus,
  onDeleteStaffMember,
  initialSubTab = 'info'
}: ProfileViewProps) {
  const [profileSubTab, setProfileSubTab] = useState<'info' | 'staff'>(initialSubTab);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showClearDataConfirm, setShowClearDataConfirm] = useState(false);

  // Sync internal sub-tab if initialSubTab prop changes
  useEffect(() => {
    setProfileSubTab(initialSubTab);
  }, [initialSubTab]);
  
  // State for fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');

  // Creation State elements when profile is null
  const [createName, setCreateName] = useState('');
  const [createEmail, setCreateEmail] = useState('');
  const [createPhone, setCreatePhone] = useState('');
  const [createCompanyName, setCreateCompanyName] = useState('');

  // Password Change State
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }

    try {
      const token = localStorage.getItem('samiksha_token');
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await response.json();
      if (!response.ok) {
        setPasswordError(data.error || 'Failed to change password');
        return;
      }

      setPasswordSuccess('Password successfully updated!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setShowPasswordChange(false), 2000);
    } catch (err) {
      setPasswordError('Network error while changing password');
    }
  };

  // Sync state with profile when editing starts or profile changes
  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setEmail(profile.email);
      setPhone(profile.phone);
      setCompanyName(profile.companyName);
    }
  }, [profile, isEditing]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !companyName.trim()) {
      alert('Please fill out all fields.');
      return;
    }
    onUpdateProfile({
      name,
      email,
      phone,
      companyName
    });
    setIsEditing(false);
    alert('Corporate profile credentials updated successfully!');
  };

  const handleCancel = () => {
    if (profile) {
      setName(profile.name);
      setEmail(profile.email);
      setPhone(profile.phone);
      setCompanyName(profile.companyName);
    }
    setIsEditing(false);
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim() || !createEmail.trim() || !createPhone.trim() || !createCompanyName.trim()) {
      alert('Please fill in all the profile fields.');
      return;
    }
    const newProfile: ProfileState = {
      name: createName,
      email: createEmail,
      phone: createPhone,
      companyName: createCompanyName
    };
    onUpdateProfile(newProfile);
    alert('Corporate owner profile initialized successfully!');
    // Clear create inputs
    setCreateName('');
    setCreateEmail('');
    setCreatePhone('');
    setCreateCompanyName('');
  };

  const handleDeleteProfile = () => {
    setShowDeleteConfirm(true);
  };

  const handleOpenAlertSettings = () => {
    alert('Simulating alert notifications payload configuration. Alert notifications active!');
  };

  // Get first 2 letters of name for beautiful badge
  const getInitials = (fullName: string) => {
    if (!fullName) return 'NU';
    return fullName.trim().substring(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6 animate-fade-in" id="profile-container">
      {/* Welcome Hero */}
      <section className="bg-white p-5 rounded-2xl shadow-xs border border-[#ebeef3] flex justify-between items-center flex-wrap gap-4" id="profile-hero">
        <div>
          <h2 className="text-xl font-extrabold text-text-main">Owner Profile Settings</h2>
        </div>
        {profileSubTab === 'info' && profile && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1.5 bg-primary-brand hover:bg-primary-container text-white px-4 py-2.5 rounded-xl font-bold transition-all text-xs uppercase cursor-pointer"
            id="edit-profile-btn"
          >
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
        )}
      </section>

      {/* Visual Sub-Tabs */}
      <div className="flex border-b border-[#ebeef3] gap-6" id="profile-tabs-header">
        <button
          type="button"
          onClick={() => setProfileSubTab('info')}
          className={`pb-3 text-sm font-extrabold transition-all border-b-2 relative cursor-pointer ${
            profileSubTab === 'info'
              ? 'border-primary-brand text-primary-brand font-black'
              : 'border-transparent text-text-variant hover:text-text-main'
          }`}
        >
          My Profile Identity
        </button>
        <button
          type="button"
          onClick={() => setProfileSubTab('staff')}
          className={`pb-3 text-sm font-extrabold transition-all border-b-2 relative flex items-center gap-1.5 cursor-pointer ${
            profileSubTab === 'staff'
              ? 'border-primary-brand text-primary-brand font-black'
              : 'border-transparent text-text-variant hover:text-text-main'
          }`}
        >
          <Users className="w-4 h-4" />
          Staff Controls ({staff.length})
        </button>
      </div>

      {profileSubTab === 'info' ? (
        /* Profile Details and Session Actions Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Profile Info card / Form */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 shadow-sm border-l-4 border-primary-brand border-t border-b border-r border-[#c1c6d7]/30" id="profile-card">
          {!profile ? (
            /* Creation Form for Deleted / Empty Profile */
            <form onSubmit={handleCreateProfile} className="space-y-6">
              <div>
                <h3 className="font-extrabold text-sm text-[#717786] uppercase tracking-wider border-b border-[#ebeef3] pb-2.5 mb-2">Initialize Profile</h3>
                <p className="text-text-variant text-xs font-semibold mb-4">No active profile found. Create your owner credentials to restore administrative rights.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Full Name</label>
                  <input
                    type="text"
                    required
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    className="w-full h-12 px-4 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main"
                    placeholder="e.g. Khushi Sethi"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Email Address</label>
                  <input
                    type="email"
                    required
                    value={createEmail}
                    onChange={(e) => setCreateEmail(e.target.value)}
                    className="w-full h-12 px-4 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main"
                    placeholder="e.g. email@company.com"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Phone Contact</label>
                  <input
                    type="text"
                    required
                    value={createPhone}
                    onChange={(e) => setCreatePhone(e.target.value)}
                    className="w-full h-12 px-4 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main"
                    placeholder="e.g. +91 94123 45678"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Company Name</label>
                  <input
                    type="text"
                    required
                    value={createCompanyName}
                    onChange={(e) => setCreateCompanyName(e.target.value)}
                    className="w-full h-12 px-4 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main"
                    placeholder="e.g. Gas Agency Corp"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#ebeef3]">
                <button
                  type="submit"
                  className="w-full md:w-auto px-6 py-3 bg-primary-brand hover:bg-primary-container text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-md"
                >
                  <Check className="w-4 h-4" /> Initialize Owner Profile
                </button>
              </div>
            </form>
          ) : isEditing ? (
            /* Editing State of Profile */
            <form onSubmit={handleSave} className="space-y-6">
              <h3 className="font-extrabold text-sm text-[#717786] uppercase tracking-wider border-b border-[#ebeef3] pb-2.5 mb-2">Edit Account Profile</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-12 px-4 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main"
                    placeholder="Your Full Name"
                    id="edit-name-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-12 px-4 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main"
                    placeholder="Corporate Email"
                    id="edit-email-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Phone Contact</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-12 px-4 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main"
                    placeholder="Verified Contact No"
                    id="edit-phone-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Company Name</label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full h-12 px-4 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main"
                    placeholder="Agency Name"
                    id="edit-company-input"
                  />
                </div>
              </div>

              {/* Edit actions buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t border-[#ebeef3]">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-5 py-2.5 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase transition-colors cursor-pointer flex items-center gap-1"
                  id="edit-cancel-btn"
                >
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-primary-brand hover:bg-primary-container text-white font-bold rounded-xl text-xs uppercase transition-colors cursor-pointer flex items-center gap-1 shadow-md"
                  id="edit-save-btn"
                >
                  <Check className="w-4 h-4" /> Save Details
                </button>
              </div>
            </form>
          ) : (
            /* Normal View of Profile */
            <div>
              <div className="flex flex-col md:flex-row items-center gap-6 mb-6">
                <div className="w-20 h-20 rounded-full bg-[#0070ea] text-[#fefcff] font-extrabold flex items-center justify-center text-2xl shadow-sm tracking-wide grow-0 shrink-0 select-none">
                  {getInitials(profile.name)}
                </div>

                <div className="text-center md:text-left flex-1 space-y-1">
                  <h3 className="text-xl font-extrabold text-text-main" id="profile-display-name">{profile.name}</h3>
                  <p className="font-bold text-primary-brand text-base" id="profile-display-company">{profile.companyName}</p>
                  
                  <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
                    <span className="flex items-center gap-1 px-3 py-1 bg-surface-low text-text-variant rounded-full text-[10px] font-bold font-sans">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#717786]" />
                      Verified Administrator
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#ebeef3]">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">EMAIL ADDRESS REGISTRATION</label>
                  <div className="flex items-center gap-3 p-3 bg-surface-low rounded-xl border border-[#ebeef3]">
                    <Mail className="w-4.5 h-4.5 text-primary-brand" />
                    <span className="text-xs font-bold text-text-main" id="profile-display-email">{profile.email}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">PHONE NUMBER REGISTRATION</label>
                  <div className="flex items-center gap-3 p-3 bg-surface-low rounded-xl border border-[#ebeef3]">
                    <Phone className="w-4.5 h-4.5 text-primary-brand" />
                    <span className="text-xs font-bold text-text-main" id="profile-display-phone">{profile.phone}</span>
                  </div>
                </div>
              </div>

              {/* Password Change Toggle */}
              <div className="mt-6 pt-6 border-t border-[#ebeef3]">
                {!showPasswordChange ? (
                  <button
                    type="button"
                    onClick={() => { setShowPasswordChange(true); setPasswordSuccess(''); setPasswordError(''); }}
                    className="flex items-center gap-2 px-4 py-2 bg-surface-low text-text-main hover:bg-[#e0e3e8] font-bold rounded-xl text-xs uppercase transition-colors cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-primary-brand" /> Change Account Password
                  </button>
                ) : (
                  <form onSubmit={handleChangePassword} className="space-y-4 bg-surface-low p-4 rounded-xl border border-[#ebeef3]">
                    <h4 className="font-extrabold text-sm text-text-main mb-3 flex items-center gap-2">
                      <Lock className="w-4 h-4 text-primary-brand" /> Security Settings
                    </h4>
                    
                    {passwordError && <div className="text-xs text-red-600 font-bold bg-red-50 p-2 rounded-lg">{passwordError}</div>}
                    {passwordSuccess && <div className="text-xs text-emerald-600 font-bold bg-emerald-50 p-2 rounded-lg">{passwordSuccess}</div>}

                    <div className="space-y-3">
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full h-10 px-3 border border-[#c1c6d7] rounded-lg text-sm"
                        placeholder="Current Password"
                      />
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full h-10 px-3 border border-[#c1c6d7] rounded-lg text-sm"
                        placeholder="New Password (min 6 chars)"
                      />
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full h-10 px-3 border border-[#c1c6d7] rounded-lg text-sm"
                        placeholder="Confirm New Password"
                      />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowPasswordChange(false)}
                        className="flex-1 py-2 bg-white border border-[#c1c6d7] text-text-main font-bold rounded-lg text-xs uppercase"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2 bg-primary-brand text-white font-bold rounded-lg text-xs uppercase"
                      >
                        Update
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Credentials & Dynamic Danger Zone (Right sidebar) */}
        <div className="lg:col-span-4 justify-self-stretch h-full">
          <div className="bg-white rounded-2xl p-5 border border-[#ebeef3] space-y-5 h-full flex flex-col justify-between shadow-xs">
            <div>
              <h3 className="font-bold text-sm text-text-main flex items-center gap-1.5 uppercase tracking-wide border-b border-[#ebeef3] pb-3 mb-3">
                Session Controls
              </h3>
              <p className="text-xs text-text-variant leading-relaxed">
                Manage your active gas agency management session dashboard, wipe active memory blocks to start clean, or switch user profile logins.
              </p>
            </div>
            
            <div className="space-y-3 pt-4">
              {profile && (
                <button
                  type="button"
                  onClick={handleDeleteProfile}
                  className="w-full py-3 bg-red-50 hover:bg-red-100 text-[#ba1a1a] font-bold border border-red-200 rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-xs transition-all active:scale-97 cursor-pointer"
                  id="delete-profile-btn"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                  Delete Credentials
                </button>
              )}
              
              <button
                type="button"
                onClick={() => setShowClearDataConfirm(true)}
                className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-sm transition-all active:scale-97 cursor-pointer"
                id="clear-all-data-btn"
              >
                <Database className="w-4.5 h-4.5" />
                Clear All Active Data
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="w-full py-3 border border-slate-200 text-text-main hover:bg-surface-low font-bold rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                <LogOut className="w-4.5 h-4.5 text-text-variant" />
                Logout Session
              </button>
            </div>
          </div>
        </div>
      </div>
    ) : (
      /* Staff Management Section */
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#ebeef3] animate-fade-in text-left" id="profile-staff-card">
        <StaffView
          staff={staff}
          onAddStaffMember={onAddStaffMember}
          onToggleStaffStatus={onToggleStaffStatus}
          onDeleteStaffMember={onDeleteStaffMember}
        />
      </div>
    )}

      {/* Custom Master Profile Deletion Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30 animate-fade-in">
            <div className="flex items-start gap-3 mt-1.5 mb-4">
              <div className="p-3 bg-red-100 rounded-full shrink-0">
                <Trash2 className="w-6 h-6 text-red-600 animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-text-main">Clear Owner Profile?</h3>
                <p className="text-[#717786] text-xs font-semibold">WARNING: This is a highly critical administrative operation. This action will completely erase your local owner identity and settings.</p>
              </div>
            </div>

            <div className="bg-[#fcf8f8] p-3 rounded-xl border border-red-100 mb-5 text-xs text-red-700 font-bold flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-red-600 rounded-full shrink-0"></span>
              Your gas logistics logs will remain safe.
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateProfile(null);
                  alert('Your owner credentials have been fully cleared and deactivated.');
                  setShowDeleteConfirm(false);
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Delete Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Database Reset Confirmation Modal */}
      {showClearDataConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30 animate-fade-in">
            <div className="flex items-start gap-3 mt-1.5 mb-4">
              <div className="p-3 bg-amber-100 rounded-full shrink-0">
                <Database className="w-6 h-6 text-amber-600 animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-text-main">Clear All Active Data?</h3>
                <p className="text-[#717786] text-xs font-semibold">This will reset and erase all cylinders, cash transactions, pending dues balance logs, and reports in this active session.</p>
              </div>
            </div>

            <div className="bg-[#fdfaf2] p-3 rounded-xl border border-amber-200 mb-5 text-xs text-amber-800 font-bold flex flex-col gap-1">
              <p>• All cylinders will be empty/withdrawn</p>
              <p>• Roster, history, and dues spreadsheets cleared</p>
              <p>• Ready for fresh custom configurations</p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowClearDataConfirm(false)}
                className="flex-1 py-2.5 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAllData();
                  alert('All active logs & configurations have been successfully cleared to start fresh!');
                  setShowClearDataConfirm(false);
                }}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
