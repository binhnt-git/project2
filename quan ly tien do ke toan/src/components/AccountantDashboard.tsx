/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Briefcase, CheckCircle2, AlertTriangle, TrendingUp, Calendar, 
  Plus, Edit2, LogOut, Key, Search, Filter, ShieldCheck, Mail, Lock, User
} from 'lucide-react';
import { User as UserType, Task, TaskType } from '../types';
import { getVolumeLabel, getCompletionLabel } from '../data';

interface AccountantDashboardProps {
  currentUser: UserType;
  tasks: Task[];
  onLogout: () => void;
  onUpdateTasks: (updatedTasks: Task[]) => void;
  onOpenExporter: () => void;
}

export default function AccountantDashboard({
  currentUser,
  tasks,
  onLogout,
  onUpdateTasks,
  onOpenExporter
}: AccountantDashboardProps) {
  const [activeTab, setActiveTab] = useState<'workspace' | 'settings'>('workspace');

  // Search and filter states
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Task form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskDescription, setTaskDescription] = useState('');
  const [taskType, setTaskType] = useState<TaskType>('THUONG_XUYEN');
  const [taskAssignedDate, setTaskAssignedDate] = useState('2026-06-01');
  const [taskCompletedDate, setTaskCompletedDate] = useState('');
  const [taskVolume, setTaskVolume] = useState<number>(50);
  const [taskCompletion, setTaskCompletion] = useState<number>(0);

  // Settings states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [settingsMessage, setSettingsMessage] = useState<{ text: string; error: boolean } | null>(null);

  // Filter tasks to only show CURRENT accountant's own tasks
  const myAllTasks = useMemo(() => {
    return tasks.filter(t => t.accountantEmail.toLowerCase() === currentUser.email.toLowerCase());
  }, [tasks, currentUser]);

  // Unique months lists for drop-down
  const monthsList = useMemo(() => {
    const list = new Set<string>();
    myAllTasks.forEach(t => {
      if (t.assignedDate) {
        list.add(t.assignedDate.substring(0, 7));
      }
    });
    return Array.from(list).sort().reverse();
  }, [myAllTasks]);

  // Apply searching and filters
  const filteredMyTasks = useMemo(() => {
    return myAllTasks.filter(t => {
      if (selectedMonth !== 'all' && (!t.assignedDate || !t.assignedDate.startsWith(selectedMonth))) {
        return false;
      }
      if (selectedType !== 'all' && t.type !== selectedType) {
        return false;
      }
      if (searchQuery && !t.description.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [myAllTasks, selectedMonth, selectedType, searchQuery]);

  // KPI Calculations
  const stats = useMemo(() => {
    const total = filteredMyTasks.length;
    const completed = filteredMyTasks.filter(t => !!t.completedDate).length;
    const pending = total - completed;

    // Completed rates
    const completions = filteredMyTasks.filter(t => !!t.completedDate);
    const excellentCount = completions.filter(t => t.completion >= 91).length;
    const passCount = completions.filter(t => t.completion >= 71 && t.completion <= 90).length;
    const failCount = completions.filter(t => t.completion <= 70).length;

    const avgScore = completions.length > 0
      ? Math.round(completions.reduce((acc, curr) => acc + curr.completion, 0) / completions.length)
      : 0;

    return { total, completed, pending, avgScore, excellentCount, passCount, failCount };
  }, [filteredMyTasks]);

  const handleOpenTaskModal = (task: Task | null = null) => {
    if (task) {
      setEditingTask(task);
      setTaskDescription(task.description);
      setTaskType(task.type);
      setTaskAssignedDate(task.assignedDate);
      setTaskCompletedDate(task.completedDate);
      setTaskVolume(task.volume);
      setTaskCompletion(task.completion);
    } else {
      setEditingTask(null);
      setTaskDescription('');
      setTaskType('THUONG_XUYEN');
      setTaskAssignedDate(new Date().toISOString().substring(0, 10));
      setTaskCompletedDate('');
      setTaskVolume(50);
      setTaskCompletion(0);
    }
    setIsModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskDescription.trim()) return;

    let updatedTasks: Task[] = [];
    if (editingTask) {
      updatedTasks = tasks.map(t => t.id === editingTask.id ? {
        ...t,
        description: taskDescription,
        type: taskType,
        assignedDate: taskAssignedDate,
        completedDate: taskCompletedDate,
        volume: Number(taskVolume),
        completion: taskCompletedDate ? Number(taskCompletion) : 0
      } : t);
    } else {
      // Create self-reported task
      const nextSeq = tasks.length > 0 ? Math.max(...tasks.map(t => t.seq)) + 1 : 1;
      const newTask: Task = {
        id: `t-${Date.now()}`,
        seq: nextSeq,
        description: taskDescription,
        type: taskType,
        assignedDate: taskAssignedDate,
        completedDate: taskCompletedDate,
        volume: Number(taskVolume),
        completion: taskCompletedDate ? Number(taskCompletion) : 0,
        accountantEmail: currentUser.email
      };
      updatedTasks = [...tasks, newTask];
    }

    onUpdateTasks(updatedTasks);
    setIsModalOpen(false);
  };

  // Quick Change Password
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMessage(null);

    if (!currentPassword || !newPassword) {
      setSettingsMessage({ text: 'Vui lòng nhập đầy đủ thông tin mật khẩu.', error: true });
      return;
    }

    // Access storage
    const storedUsers = localStorage.getItem('acc_tracker_users');
    if (storedUsers) {
      const users: UserType[] = JSON.parse(storedUsers);
      const userIndex = users.findIndex(u => u.email.toLowerCase() === currentUser.email.toLowerCase());

      if (userIndex !== -1) {
        if (users[userIndex].password !== currentPassword) {
          setSettingsMessage({ text: 'Mật khẩu hiện tại không đúng.', error: true });
          return;
        }

        // Change password list
        users[userIndex].password = newPassword;
        localStorage.setItem('acc_tracker_users', JSON.stringify(users));
        setSettingsMessage({ text: 'Thay đổi mật khẩu thành công!', error: false });
        setCurrentPassword('');
        setNewPassword('');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* Sidebar - Emerald themed for Accountants */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-600 flex items-center justify-center font-bold text-white shadow-md shadow-emerald-600/25">
              KT
            </div>
            <div>
              <p className="text-sm font-bold text-white tracking-wide">Bàn Kế Toán</p>
              <p className="text-[10px] text-slate-400">Không gian làm việc cá nhân</p>
            </div>
          </div>
        </div>

        {/* User profile identifier badge */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800/60">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-xs text-emerald-400 font-bold border border-slate-700">
              {currentUser.name ? currentUser.name.charAt(0) : 'KT'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{currentUser.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation tabs */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <button
            id="tab-btn-workspace"
            onClick={() => setActiveTab('workspace')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
              activeTab === 'workspace'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Briefcase className="h-4.5 w-4.5" />
            Không gian công việc
          </button>
          
          <button
            id="tab-btn-settings"
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="h-4.5 w-4.5" />
            Đổi mật khẩu
          </button>
        </nav>

        {/* Exporter triggers */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          <button
            id="btn-sidebar-export-acc"
            onClick={onOpenExporter}
            className="w-full flex items-center justify-between text-left text-xs bg-slate-800/50 hover:bg-slate-800 text-emerald-400 font-medium p-2.5 rounded-xl border border-slate-800/85 transition-colors"
          >
            <span>Nhúng Github/Vercel</span>
            <span>➜</span>
          </button>

          <button
            id="btn-logout-sidebar-acc"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-200 hover:bg-rose-950/20 transition-all cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 py-4 px-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {activeTab === 'workspace' && '💻 Sổ Ghi Nhận Công Việc Cá Nhân'}
              {activeTab === 'settings' && '🛡️ Bảo Mật Tài Khoản'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Mã số nhân viên: {currentUser.email} • Các nhân viên khác hoàn toàn ẩn thông tin
            </p>
          </div>

          <div className="flex items-center gap-3">
            {activeTab === 'workspace' && (
              <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                <Calendar className="h-4 w-4 text-slate-500" />
                <select
                  id="select-month-acc"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-transparent border-none text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="all">Mọi thời kỳ</option>
                  {monthsList.map(month => (
                    <option key={month} value={month}>Tháng {month.substring(5)}/{month.substring(0, 4)}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </header>

        {/* Page Area padding */}
        <div className="p-6 space-y-6">

          {activeTab === 'workspace' && (
            <>
              {/* Statistic widgets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-dashed border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400">Tổng Việc Được Giao</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</p>
                    <p className="text-[10px] text-slate-400 mt-1">Gồm việc định kì & phát sinh</p>
                  </div>
                  <div className="h-10 w-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center">
                    <Briefcase className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-dashed border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400">Tỷ Lệ Hoàn Thành</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">
                      {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
                    </p>
                    <p className="text-[10px] text-emerald-600/80 mt-1 font-semibold">Đã hoàn tất: {stats.completed} việc</p>
                  </div>
                  <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-dashed border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400">Đang Giải Quyết</p>
                    <p className="text-2xl font-bold text-amber-600 mt-1">{stats.pending}</p>
                    <p className="text-[10px] text-amber-500/80 mt-1 font-semibold">Cần đẩy nhanh tiến độ</p>
                  </div>
                  <div className="h-10 w-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-dashed border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400 font-sans">Hiệu Suất Cực Tốt (≥91%)</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{stats.excellentCount} việc</p>
                    <p className="text-[10px] text-slate-400 mt-1">Điểm TB: {stats.avgScore}%</p>
                  </div>
                  <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* Task table of the accountant */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        id="search-task-acc"
                        type="text"
                        placeholder="Lọc nội dung của tôi..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-xs w-52"
                      />
                    </div>

                    <select
                      id="select-type-acc"
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
                    >
                      <option value="all">Tất cả phân loại</option>
                      <option value="THUONG_XUYEN">Thường xuyên</option>
                      <option value="DOT_XUAT">Đột xuất</option>
                    </select>
                  </div>

                  <button
                    id="btn-acc-self-report"
                    onClick={() => handleOpenTaskModal()}
                    className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Báo Cáo Việc Mới (Tự Khai Trình)
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-semibold text-[10px] uppercase tracking-wider">
                        <th className="py-3 px-4 w-12 text-center">STT</th>
                        <th className="py-3 px-4 min-w-[280px]">Nội Dung Công Việc Chi Tiết</th>
                        <th className="py-3 px-4 w-32">Phân Loại</th>
                        <th className="py-3 px-4 w-28 text-center">Ngày Giao</th>
                        <th className="py-3 px-4 w-28 text-center">Ngày Xong</th>
                        <th className="py-3 px-4 w-32">Khối Lượng</th>
                        <th className="py-3 px-4 w-36">Mức Đạt Đánh Giá</th>
                        <th className="py-3 px-4 w-24 text-center">Cập Nhật</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                      {filteredMyTasks.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="text-center py-12 text-slate-400">
                            Không có công việc nào được ghi nhận. Nhấp "Báo Cáo Việc Mới" để khai trình sự vụ đầu tiên!
                          </td>
                        </tr>
                      ) : (
                        filteredMyTasks.map((t) => {
                          const volBadge = getVolumeLabel(t.volume);
                          const completeBadge = getCompletionLabel(t.completion, !!t.completedDate);
                          
                          return (
                            <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3.5 px-4 text-center font-bold text-slate-400">{t.seq}</td>
                              <td className="py-3.5 px-4 font-medium text-slate-800 leading-relaxed max-w-sm md:max-w-xl">
                                {t.description}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  t.type === 'THUONG_XUYEN' 
                                    ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                                    : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                                }`}>
                                  {t.type === 'THUONG_XUYEN' ? 'Thường xuyên' : 'Đột xuất'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center whitespace-nowrap font-mono text-slate-500">{t.assignedDate}</td>
                              <td className="py-3.5 px-4 text-center whitespace-nowrap font-mono text-slate-500">
                                {t.completedDate ? t.completedDate : <span className="italic text-[10px] text-amber-500 bg-amber-50 px-2 py-0.5 rounded">Đang xử lý</span>}
                              </td>
                              <td className="py-3.5 px-4">
                                <div className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${volBadge.bg}`}>
                                  {volBadge.label}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] ${completeBadge.bg}`}>
                                  {completeBadge.label}
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex items-center justify-center">
                                  <button
                                    id={`btn-report-progress-${t.id}`}
                                    onClick={() => handleOpenTaskModal(t)}
                                    className="flex items-center gap-1.5 px-2.5 py-1 text-emerald-700 hover:text-white hover:bg-emerald-600 rounded-lg border border-emerald-200 transition-all font-semibold"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                    Báo cáo
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-md mx-auto bg-white p-6 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Thiết Lập Mật Khẩu Đăng Nhập</h3>
                  <p className="text-xs text-slate-400">Đổi mật khẩu bảo mật tài khoản kế toán cá nhân</p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Mật khẩu hiện tại
                  </label>
                  <input
                    id="sett-current-pass"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Nhập mật khẩu đang sử dụng"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Mật khẩu mới
                  </label>
                  <input
                    id="sett-new-pass"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mật khẩu bảo mật cá nhân mới"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-xs"
                    required
                  />
                </div>

                {settingsMessage && (
                  <p className={`text-xs p-2.5 rounded-xl font-semibold border ${
                    settingsMessage.error 
                      ? 'bg-rose-50 text-rose-600 border-rose-100' 
                      : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                  }`}>
                    {settingsMessage.error ? '⚠️' : '✓'} {settingsMessage.text}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Cập Nhật Mật Khẩu
                </button>
              </form>
            </div>
          )}

        </div>
      </main>

      {/* MODAL Task Update Details (Assigned, Completed Date, Volume, Completion Slider) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden transform scale-100 transition-all">
            <div className="bg-emerald-900 text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                {editingTask ? 'Cập Nhật Cáo Trình Công Việc' : 'Tự Khai Trình Việc Làm Mới'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="p-6 space-y-4">
              {/* Task description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Nội dung công việc của tôi
                </label>
                <textarea
                  id="form-acc-task-desc"
                  rows={3}
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Nhập chi tiết nội dung công việc báo cáo..."
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-xs placeholder-slate-400 outline-none"
                  required
                />
              </div>

              {/* Grid 2 Column */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Phân loại
                  </label>
                  <select
                    id="form-acc-task-type"
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as TaskType)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-xs"
                  >
                    <option value="THUONG_XUYEN">Thường xuyên</option>
                    <option value="DOT_XUAT">Đột xuất</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Thời gian giao (Bắt đầu)
                  </label>
                  <input
                    id="form-acc-assigned-date"
                    type="date"
                    value={taskAssignedDate}
                    onChange={(e) => setTaskAssignedDate(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-xs"
                    required
                  />
                </div>
              </div>

              {/* Task completion Date */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Ngày hoàn thành (Bỏ trống nếu đang tiếp tục xử lý)
                </label>
                <input
                  id="form-acc-completed-date"
                  type="date"
                  value={taskCompletedDate}
                  onChange={(e) => setTaskCompletedDate(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>

              {/* Volume Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  <span>Khối lượng công việc (Độ nặng tác vụ)</span>
                  <span className="text-emerald-700 font-mono font-bold">Thang: {taskVolume} điểm</span>
                </div>
                <input
                  id="form-acc-volume"
                  type="range"
                  min="0"
                  max="100"
                  value={taskVolume}
                  onChange={(e) => setTaskVolume(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1 uppercase">
                  <span>Ít (0-30 điểm)</span>
                  <span>Trung bình (31-70 điểm)</span>
                  <span>Nhiều (71-100 điểm)</span>
                </div>
              </div>

              {/* Completion Rate Slider - only shown/editable if completed date is selected! */}
              {taskCompletedDate && (
                <div>
                  <div className="flex justify-between text-xs font-bold text-emerald-700 uppercase tracking-wide mb-1">
                    <span>Mức độ hoàn thành đạt được (%)</span>
                    <span className="text-emerald-600 font-mono font-semibold">Tỷ lệ: {taskCompletion}%</span>
                  </div>
                  <input
                    id="form-acc-completion"
                    type="range"
                    min="0"
                    max="100"
                    value={taskCompletion}
                    onChange={(e) => setTaskCompletion(Number(e.target.value))}
                    className="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1 uppercase">
                    <span>Không đạt (0-70%)</span>
                    <span>Đạt (71-90%)</span>
                    <span>Xuất sắc (91-100%)</span>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Đóng
                </button>
                <button
                  id="btn-save-acc-task"
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 shadow-md transition-colors"
                >
                  Lưu báo cáo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
