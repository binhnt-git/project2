/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Users, Briefcase, FileSpreadsheet, Plus, Edit2, Trash2, 
  Search, Filter, LogOut, CheckCircle2, AlertTriangle, 
  TrendingUp, Calendar, ArrowUpRight, BarChart3, UserPlus, Mail, Lock
} from 'lucide-react';
import { User, Task, TaskType } from '../types';
import { getVolumeLabel, getCompletionLabel } from '../data';

interface LeaderDashboardProps {
  currentUser: User;
  users: User[];
  tasks: Task[];
  onLogout: () => void;
  onUpdateTasks: (updatedTasks: Task[]) => void;
  onUpdateUsers: (updatedUsers: User[]) => void;
  onOpenExporter: () => void;
}

export default function LeaderDashboard({
  currentUser,
  users,
  tasks,
  onLogout,
  onUpdateTasks,
  onUpdateUsers,
  onOpenExporter
}: LeaderDashboardProps) {
  const [activeTab, setActiveTab] = useState<'synthesis' | 'tasks' | 'accounts'>('synthesis');
  
  // Filtering and Searching states
  const [selectedMonth, setSelectedMonth] = useState<string>('all'); // 'all', '2026-05', '2026-06' etc.
  const [selectedAccountant, setSelectedAccountant] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCompletionLevel, setSelectedCompletionLevel] = useState<string>('all'); // 'all', 'tot', 'dat', 'khong_dat', 'chua_xong'
  const [searchQuery, setSearchQuery] = useState('');

  // Task Modal states
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskDescription, setTaskDescription] = useState('');
  const [taskType, setTaskType] = useState<TaskType>('THUONG_XUYEN');
  const [taskAssignedDate, setTaskAssignedDate] = useState('2026-06-01');
  const [taskCompletedDate, setTaskCompletedDate] = useState('');
  const [taskVolume, setTaskVolume] = useState<number>(50); // slider 0 - 100
  const [taskCompletion, setTaskCompletion] = useState<number>(0); // slider 0 - 100
  const [taskAccountantEmail, setTaskAccountantEmail] = useState('');

  // Account Modal states
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<User | null>(null);
  const [accEmail, setAccEmail] = useState('');
  const [accName, setAccName] = useState('');
  const [accPassword, setAccPassword] = useState('');
  const [accError, setAccError] = useState('');

  // Accountants list (filtered by role)
  const accountants = useMemo(() => users.filter(u => u.role === 'ACCOUNTANT'), [users]);

  // Unique months available in the task list for filter dropdown
  const monthsList = useMemo(() => {
    const months = new Set<string>();
    tasks.forEach(t => {
      if (t.assignedDate) {
        months.add(t.assignedDate.substring(0, 7)); // YYYY-MM
      }
    });
    return Array.from(months).sort().reverse();
  }, [tasks]);

  // Filtered tasks for the "Danh sách công việc" view and reporting
  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      // Month filter
      if (selectedMonth !== 'all' && (!t.assignedDate || !t.assignedDate.startsWith(selectedMonth))) {
        return false;
      }
      // Accountant filter
      if (selectedAccountant !== 'all' && t.accountantEmail !== selectedAccountant) {
        return false;
      }
      // Type filter
      if (selectedType !== 'all' && t.type !== selectedType) {
        return false;
      }
      // Search Box filter
      if (searchQuery && !t.description.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Completion evaluation level filter
      if (selectedCompletionLevel !== 'all') {
        const isDone = !!t.completedDate;
        if (selectedCompletionLevel === 'chua_xong') {
          if (isDone) return false;
        } else {
          if (!isDone) return false;
          if (selectedCompletionLevel === 'tot' && t.completion <= 90) return false;
          if (selectedCompletionLevel === 'dat' && (t.completion < 71 || t.completion > 90)) return false;
          if (selectedCompletionLevel === 'khong_dat' && t.completion > 70) return false;
        }
      }
      return true;
    });
  }, [tasks, selectedMonth, selectedAccountant, selectedType, selectedCompletionLevel, searchQuery]);

  // Combined statistics for Dashboard Overview based CURRENT filters (respect month, etc)
  const stats = useMemo(() => {
    const total = filteredTasks.length;
    const completed = filteredTasks.filter(t => !!t.completedDate).length;
    const pending = total - completed;
    
    // completed levels
    const good = filteredTasks.filter(t => !!t.completedDate && t.completion >= 91).length;
    const fair = filteredTasks.filter(t => !!t.completedDate && t.completion >= 71 && t.completion <= 90).length;
    const fail = filteredTasks.filter(t => !!t.completedDate && t.completion <= 70).length;

    // Task Volume distribution
    const volLow = filteredTasks.filter(t => t.volume <= 30).length;
    const volMid = filteredTasks.filter(t => t.volume > 30 && t.volume <= 70).length;
    const volHigh = filteredTasks.filter(t => t.volume > 70).length;

    // Average completion score for completed tasks
    const completedWithScore = filteredTasks.filter(t => !!t.completedDate);
    const avgScore = completedWithScore.length > 0 
      ? Math.round(completedWithScore.reduce((acc, curr) => acc + curr.completion, 0) / completedWithScore.length)
      : 0;

    return { total, completed, pending, good, fair, fail, volLow, volMid, volHigh, avgScore };
  }, [filteredTasks]);

  // Calculate statistics per individual accountant
  const accountantStats = useMemo(() => {
    return accountants.map(acc => {
      const accTasks = tasks.filter(t => t.accountantEmail === acc.email && (selectedMonth === 'all' || t.assignedDate.startsWith(selectedMonth)));
      const completed = accTasks.filter(t => !!t.completedDate);
      const totalCount = accTasks.length;
      const completedCount = completed.length;
      
      const goodCount = completed.filter(t => t.completion >= 91).length;
      const fairCount = completed.filter(t => t.completion >= 71 && t.completion <= 90).length;
      const badCount = completed.filter(t => t.completion <= 70).length;

      const rate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
      return {
        ...acc,
        total: totalCount,
        completed: completedCount,
        pending: totalCount - completedCount,
        good: goodCount,
        fair: fairCount,
        bad: badCount,
        rate
      };
    });
  }, [accountants, tasks, selectedMonth]);

  // Handle Export to CSV (Monthly synthesized report)
  const handleExportCSV = () => {
    const monthLabel = selectedMonth === 'all' ? 'TAT_CA_CAC_THANG' : selectedMonth;
    const filename = `Bao_Cao_Tien_Do_Ke_Toan_${monthLabel}.csv`;
    
    // Header columns in Unicode Vietnamese readable by Excel
    let csvContent = '\uFEFF'; // Add BOM for Excel Vietnamese encoding
    csvContent += 'STT;Kế Toán Phụ Trách;Nội Dung Công Việc;Phân Loại;Ngày Giao;Ngày Hoàn Thành;Khối Lượng;Mức Độ Hoàn Thành (%);Đánh Giá\r\n';
    
    filteredTasks.forEach((t, i) => {
      const accName = accountants.find(a => a.email === t.accountantEmail)?.name || t.accountantEmail;
      const typeLabel = t.type === 'THUONG_XUYEN' ? 'Thường xuyên' : 'Đột xuất';
      
      const volInfo = t.volume <= 30 ? 'Ít' : t.volume <= 70 ? 'Trung bình' : 'Nhiều';
      const completeInfo = !t.completedDate 
        ? 'Chưa đánh giá' 
        : t.completion <= 70 
          ? 'Không đạt' 
          : t.completion <= 90 
            ? 'Đạt' 
            : 'Tốt';

      const row = [
        t.seq,
        `"${accName}"`,
        `"${t.description.replace(/"/g, '""')}"`,
        `"${typeLabel}"`,
        t.assignedDate,
        t.completedDate || 'Chưa xong',
        `"${volInfo} (${t.volume})"`,
        t.completedDate ? t.completion : '-',
        `"${completeInfo}"`
      ].join(';');
      csvContent += row + '\r\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Add/Edit Task helpers
  const handleOpenTaskModal = (task: Task | null = null) => {
    if (task) {
      setEditingTask(task);
      setTaskDescription(task.description);
      setTaskType(task.type);
      setTaskAssignedDate(task.assignedDate);
      setTaskCompletedDate(task.completedDate);
      setTaskVolume(task.volume);
      setTaskCompletion(task.completion);
      setTaskAccountantEmail(task.accountantEmail);
    } else {
      setEditingTask(null);
      setTaskDescription('');
      setTaskType('THUONG_XUYEN');
      setTaskAssignedDate(new Date().toISOString().substring(0, 10));
      setTaskCompletedDate('');
      setTaskVolume(50);
      setTaskCompletion(0);
      setTaskAccountantEmail(accountants[0]?.email || '');
    }
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskDescription.trim()) return;

    let updatedList: Task[] = [];
    if (editingTask) {
      updatedList = tasks.map(t => t.id === editingTask.id ? {
        ...t,
        description: taskDescription,
        type: taskType,
        assignedDate: taskAssignedDate,
        completedDate: taskCompletedDate,
        volume: Number(taskVolume),
        completion: taskCompletedDate ? Number(taskCompletion) : 0,
        accountantEmail: taskAccountantEmail
      } : t);
    } else {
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
        accountantEmail: taskAccountantEmail
      };
      updatedList = [...tasks, newTask];
    }

    onUpdateTasks(updatedList);
    setIsTaskModalOpen(false);
  };

  const handleDeleteTask = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa công việc này không?')) {
      const updated = tasks.filter(t => t.id !== id);
      onUpdateTasks(updated);
    }
  };

  // Account management helpers
  const handleOpenAccountModal = (account: User | null = null) => {
    setAccError('');
    if (account) {
      setEditingAccount(account);
      setAccEmail(account.email);
      setAccName(account.name);
      setAccPassword(account.password || '');
    } else {
      setEditingAccount(null);
      setAccEmail('');
      setAccName('');
      setAccPassword('');
    }
    setIsAccountModalOpen(true);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setAccError('');

    const emailTrimmed = accEmail.trim();
    const nameTrimmed = accName.trim();
    const passTrimmed = accPassword.trim();

    if (!emailTrimmed || !nameTrimmed || !passTrimmed) {
      setAccError('Vui lòng điền đầy đủ thông tin.');
      return;
    }

    // Email check format simple
    if (!emailTrimmed.includes('@')) {
      setAccError('Email không đúng định dạng.');
      return;
    }

    let updatedUsers = [...users];

    if (editingAccount) {
      // Edit mode
      updatedUsers = users.map(u => u.email === editingAccount.email ? {
        ...u,
        email: emailTrimmed,
        name: nameTrimmed,
        password: passTrimmed
      } : u);
      
      // Update tasks if email changed
      if (editingAccount.email !== emailTrimmed) {
        const updatedTasks = tasks.map(t => t.accountantEmail === editingAccount.email ? {
          ...t,
          accountantEmail: emailTrimmed
        } : t);
        onUpdateTasks(updatedTasks);
      }
    } else {
      // Add mode - check existence
      const exists = users.some(u => u.email.toLowerCase() === emailTrimmed.toLowerCase());
      if (exists) {
        setAccError('Tài khoản Email này đã tồn tại trên hệ thống.');
        return;
      }

      const newAccount: User = {
        email: emailTrimmed,
        name: nameTrimmed,
        password: passTrimmed,
        role: 'ACCOUNTANT',
        createdAt: new Date().toISOString().substring(0, 10)
      };
      updatedUsers.push(newAccount);
    }

    onUpdateUsers(updatedUsers);
    setIsAccountModalOpen(false);
  };

  const handleDeleteAccount = (email: string) => {
    if (window.confirm(`Xóa tài khoản này sẽ làm mất quyền truy cập của nhân viên. Các công việc liên kết của họ vẫn được giữ lại dưới tên email này. Bạn có muốn tiếp tục?`)) {
      const updated = users.filter(u => u.email !== email);
      onUpdateUsers(updated);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Dynamic Left Rail / Sidebar for Tablet & Desktop */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-600/25">
              AD
            </div>
            <div>
              <p className="text-sm font-bold text-white tracking-wide">Ban Lãnh Đạo</p>
              <p className="text-[10px] text-slate-400">Điều hành phòng kế toán</p>
            </div>
          </div>
        </div>

        {/* User Badge Info */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800/60">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-xs text-blue-400 font-bold border border-slate-700">
              LĐ
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{currentUser.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <button
            id="tab-btn-synthesis"
            onClick={() => setActiveTab('synthesis')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
              activeTab === 'synthesis'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="h-4.5 w-4.5" />
            Tổng hợp báo cáo
          </button>
          
          <button
            id="tab-btn-tasks"
            onClick={() => setActiveTab('tasks')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
              activeTab === 'tasks'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Briefcase className="h-4.5 w-4.5" />
            Giám sát công việc
          </button>

          <button
            id="tab-btn-accounts"
            onClick={() => setActiveTab('accounts')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
              activeTab === 'accounts'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="h-4.5 w-4.5" />
            Tài khoản kế toán
          </button>
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          <button
            id="btn-sidebar-export"
            onClick={onOpenExporter}
            className="w-full flex items-center justify-between text-left text-xs bg-slate-800/50 hover:bg-slate-800 text-blue-400 font-medium p-2.5 rounded-xl border border-slate-800/85 transition-colors"
          >
            <span>Nhúng Github/Vercel</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            id="btn-logout-sidebar"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-200 hover:bg-rose-950/20 transition-all cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main content viewport */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 py-4 px-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {activeTab === 'synthesis' && '📊 Báo Cáo Tổng Hợp & Biểu Đồ'}
              {activeTab === 'tasks' && '💼 Giám Sát Chi Tiết Tiến Độ'}
              {activeTab === 'accounts' && '🔑 Quản Lý Tài Khoản Nhân Viên'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Thực hiện bởi: {currentUser.name} • Cập nhật tự động dựa trên LocalStorage
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Global Month Selector Filter directly impacting Báo Cáo + Giám Sát */}
            <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
              <Calendar className="h-4 w-4 text-slate-500" />
              <select
                id="select-global-month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent border-none text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="all">Tất cả thời gian</option>
                {monthsList.map(month => (
                  <option key={month} value={month}>Tháng {month.substring(5)}/{month.substring(0, 4)}</option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* Dashboard Panels */}
        <div className="p-6 space-y-6">

          {/* Tab 1: Tổng hợp báo cáo (Synthesis) */}
          {activeTab === 'synthesis' && (
            <>
              {/* Metric Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-dotted border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400">KPI Hoàn Thành</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Đã xong: <span className="font-semibold text-slate-700">{stats.completed}</span> / {stats.total} vụ việc
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-dotted border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400">Mức Độ Tốt (Xuất Sắc)</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">
                      {stats.completed > 0 ? Math.round((stats.good / stats.completed) * 100) : 0}%
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Đạt loại tốt: <span className="font-semibold text-emerald-700">{stats.good}</span> việc
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-dotted border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400">Việc Đang Thực Hiện</p>
                    <p className="text-2xl font-bold text-amber-600 mt-1">{stats.pending}</p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Chưa hoàn thành hoặc chờ bàn giao
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-dotted border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400">Điểm Đánh Giá Trung Bình</p>
                    <p className="text-2xl font-bold text-indigo-600 mt-1">{stats.avgScore} / 100</p>
                    <p className="text-[10px] text-slate-500 mt-1">Tính riêng trên các việc đã bàn giao</p>
                  </div>
                  <div className="h-12 w-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                    <Briefcase className="h-6 w-6" />
                  </div>
                </div>
              </div>

              {/* Charts with SVG Stacked Bars and Doughnut (No Chart Lib Needed) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Accountant Completion Stacked Bars */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 lg:col-span-2">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Chi Tiết Hiệu Suất Theo Kế Toán Viên</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Tiến độ và số lượng công việc hoàn thành chi tiết</p>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      Tháng: {selectedMonth === 'all' ? 'Tất cả' : selectedMonth}
                    </span>
                  </div>

                  <div className="space-y-5">
                    {accountantStats.map(acc => (
                      <div key={acc.email} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{acc.name} ({acc.email})</span>
                          <span className="text-slate-500">
                            Hoàn thành <span className="font-semibold text-slate-800">{acc.completed}</span> / {acc.total} việc ({acc.rate}%)
                          </span>
                        </div>
                        {/* Horizontal Stack Bar */}
                        <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden flex">
                          {acc.total === 0 ? (
                            <div className="w-full bg-slate-100 h-full flex items-center justify-center text-[10px] text-slate-400">
                              Chưa được giao việc trong tháng này
                            </div>
                          ) : (
                            <>
                              {/* Good completed */}
                              <div 
                                style={{ width: `${(acc.good / acc.total) * 100}%` }}
                                className="bg-emerald-500 h-full transition-all duration-300"
                                title={`Tốt: ${acc.good} việc`}
                              />
                              {/* Fair completed */}
                              <div 
                                style={{ width: `${(acc.fair / acc.total) * 100}%` }}
                                className="bg-blue-500 h-full transition-all duration-300"
                                title={`Đạt: ${acc.fair} việc`}
                              />
                              {/* Bad completed */}
                              <div 
                                style={{ width: `${(acc.bad / acc.total) * 100}%` }}
                                className="bg-rose-500 h-full transition-all duration-300"
                                title={`Không đạt: ${acc.bad} việc`}
                              />
                              {/* Pending tasks */}
                              <div 
                                style={{ width: `${(acc.pending / acc.total) * 100}%` }}
                                className="bg-slate-200 h-full transition-all duration-300"
                                title={`Chưa xong: ${acc.pending} việc`}
                              />
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Legend guide */}
                  <div className="flex flex-wrap gap-x-5 gap-y-2 pt-6 mt-6 border-t border-slate-100 text-[11px] font-medium text-slate-500 justify-center">
                    <div className="flex items-center gap-1.5">
                      <div className="h-3 w-3 bg-emerald-500 rounded-sm" />
                      <span>Tốt (91-100%)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-3 w-3 bg-blue-500 rounded-sm" />
                      <span>Đạt (71-90%)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-3 w-3 bg-rose-500 rounded-sm" />
                      <span>Không đạt (0-70%)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-3 w-3 bg-slate-200 rounded-sm" />
                      <span>Đang thực hiện</span>
                    </div>
                  </div>
                </div>

                {/* Task volume breakdown diagram */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900 mb-2">Khối Lượng Phân Bổ</h3>
                  <p className="text-xs text-slate-400 mb-6">Phần trăm độ dày của các tác vụ hiện có</p>

                  <div className="flex justify-center items-center py-4 relative">
                    {/* Ring circular indicator */}
                    <svg className="w-36 h-36 transform -rotate-90">
                      <circle cx="72" cy="72" r="56" stroke="#f1f5f9" strokeWidth="16" fill="transparent" />
                      {/* We can draw simple circle segments dynamically. */}
                      {/* For simplicity we will represent stats through styled indicator blocks below */}
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-2xl font-extrabold text-slate-800">{stats.total}</span>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none mt-0.5">Công việc</p>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-rose-500" />
                        <span className="text-xs font-semibold text-slate-600">Nhiều (71-100 điểm)</span>
                      </div>
                      <span className="text-xs font-bold text-slate-800">{stats.volHigh} việc</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-amber-500" />
                        <span className="text-xs font-semibold text-slate-600">Trung bình (31-70 điểm)</span>
                      </div>
                      <span className="text-xs font-bold text-slate-800">{stats.volMid} việc</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-xs font-semibold text-slate-600">Ít (0-30 điểm)</span>
                      </div>
                      <span className="text-xs font-bold text-slate-800">{stats.volLow} việc</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Monthly Action Export bar */}
              <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-md shadow-blue-500/10 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-bold">Xuất Báo Cáo Tiến Độ Tổng Hợp Định Kỳ</h4>
                  <p className="text-xs text-blue-100 mt-1">
                    Hỗ trợ trích xuất dữ liệu của toàn bộ nhân viên được lọc trong tháng {selectedMonth === 'all' ? 'đầy đủ' : selectedMonth} dưới định dạng Excel CSV chuẩn mã hóa Unicode.
                  </p>
                </div>
                <button
                  id="btn-export-reports-action"
                  onClick={handleExportCSV}
                  disabled={filteredTasks.length === 0}
                  className={`flex items-center gap-2 px-5 py-3 outline-none rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    filteredTasks.length === 0 
                      ? 'bg-blue-700/50 text-blue-300 pointer-events-none cursor-not-allowed'
                      : 'bg-white text-blue-700 hover:bg-slate-50 shadow-md transform hover:-translate-y-0.5'
                  }`}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Tải Báo Cáo Tháng (.CSV)
                </button>
              </div>
            </>
          )}

          {/* Tab 2: Giám sát công việc (Detailed tasks tracking & editing) */}
          {activeTab === 'tasks' && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              {/* Header and Controls */}
              <div className="p-5 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-slate-50/50">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {/* Local search input */}
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      id="search-task-desc"
                      type="text"
                      placeholder="Tìm nội dung công việc..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs"
                    />
                  </div>
                  
                  {/* Task type filter */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                    <Filter className="h-3.5 w-3.5 text-slate-400" />
                    <select
                      id="select-type"
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="bg-transparent border-none text-xs text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="all">Loại công việc</option>
                      <option value="THUONG_XUYEN">Thường xuyên</option>
                      <option value="DOT_XUAT">Đột xuất</option>
                    </select>
                  </div>

                  {/* Level evaluation filter */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                    <select
                      id="select-completion-level"
                      value={selectedCompletionLevel}
                      onChange={(e) => setSelectedCompletionLevel(e.target.value)}
                      className="bg-transparent border-none text-xs text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="all">Mức hoàn thành</option>
                      <option value="tot">Tốt (91-100%)</option>
                      <option value="dat">Đạt (71-90%)</option>
                      <option value="khong_dat">Không đạt (≤70%)</option>
                      <option value="chua_xong">Chưa hoàn thành</option>
                    </select>
                  </div>

                  {/* Accountant account filter list */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                    <select
                      id="select-accountant-filter"
                      value={selectedAccountant}
                      onChange={(e) => setSelectedAccountant(e.target.value)}
                      className="bg-transparent border-none text-xs text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="all">Nhân viên phụ trách</option>
                      {accountants.map(acc => (
                        <option key={acc.email} value={acc.email}>{acc.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Export Trigger */}
                  <button
                    id="btn-export-export-table"
                    onClick={handleExportCSV}
                    disabled={filteredTasks.length === 0}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold hover:bg-slate-200 disabled:opacity-50 transition-colors"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    Xuất CSV
                  </button>

                  {/* Add Task Trigger */}
                  <button
                    id="btn-add-task"
                    onClick={() => handleOpenTaskModal()}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    Giao Việc Mới
                  </button>
                </div>
              </div>

              {/* Table details list */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-semibold text-[10px] uppercase tracking-wider">
                      <th className="py-3 px-4 w-12 text-center">STT</th>
                      <th className="py-3 px-4 md:w-44">Kế Toán Phụ Trách</th>
                      <th className="py-3 px-4 min-w-[240px]">Nội Dung Công Việc</th>
                      <th className="py-3 px-4 w-32">Phân Loại</th>
                      <th className="py-3 px-4 w-28 text-center">Ngày Giao</th>
                      <th className="py-3 px-4 w-28 text-center">Ngày Xong</th>
                      <th className="py-3 px-4 w-32">Khối Lượng</th>
                      <th className="py-3 px-4 w-36">Mức Đạt</th>
                      <th className="py-3 px-4 w-20 text-center">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                    {filteredTasks.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center py-12 text-slate-400">
                          Không tìm thấy công việc nào phù hợp với bộ lọc tìm kiếm
                        </td>
                      </tr>
                    ) : (
                      filteredTasks.map((t) => {
                        const accountantName = accountants.find(acc => acc.email === t.accountantEmail)?.name || t.accountantEmail;
                        const volBadge = getVolumeLabel(t.volume);
                        const rateBadge = getCompletionLabel(t.completion, !!t.completedDate);
                        
                        return (
                          <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-3.5 px-4 text-center font-bold text-slate-400">{t.seq}</td>
                            <td className="py-3.5 px-4 font-semibold text-slate-900">
                              <p className="truncate block max-w-[150px]" title={accountantName}>{accountantName}</p>
                              <p className="text-[10px] text-slate-400 font-normal truncate block max-w-[150px]" title={t.accountantEmail}>{t.accountantEmail}</p>
                            </td>
                            <td className="py-3.5 px-4 leading-relaxed font-medium text-slate-700 max-w-xs md:max-w-md">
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
                              {t.completedDate ? t.completedDate : <span className="italic text-[10px] text-amber-500 bg-amber-50 px-2 py-0.5 rounded">Đang làm</span>}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${volBadge.bg}`}>
                                {volBadge.label}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] ${rateBadge.bg}`}>
                                {rateBadge.label}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  id={`btn-edit-task-${t.id}`}
                                  onClick={() => handleOpenTaskModal(t)}
                                  className="p-1 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded transition-colors"
                                  title="Chỉnh sửa công việc"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  id={`btn-delete-task-${t.id}`}
                                  onClick={() => handleDeleteTask(t.id)}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded transition-colors"
                                  title="Xóa công việc"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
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
          )}

          {/* Tab 3: Quản lý tài khoản kế toán (Accounts) */}
          {activeTab === 'accounts' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Danh Sách Tài Khoản Kế Toán</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Tạo lập, sửa đổi thông tin hoặc ngắt kết nối tài khoản cán bộ phòng</p>
                  </div>
                  <button
                    id="btn-create-account"
                    onClick={() => handleOpenAccountModal()}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
                  >
                    <UserPlus className="h-4 w-4" />
                    Cấp Tài Khoản Mới
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-semibold text-[10px] uppercase tracking-wider">
                        <th className="py-3 px-4">Họ và Tên Cán Bộ</th>
                        <th className="py-3 px-4">Email Đăng Nhập</th>
                        <th className="py-3 px-4">Mật Khẩu Hiển Thị</th>
                        <th className="py-3 px-4">Ngày Cấp Tài Khoản</th>
                        <th className="py-3 px-4 text-center">Tổng Công Việc Phụ Trách</th>
                        <th className="py-3 px-4 text-center">Thao Tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                      {accountants.map((acc) => {
                        const personalTasksCount = tasks.filter(t => t.accountantEmail === acc.email).length;
                        return (
                          <tr key={acc.email} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-xs text-slate-500 font-bold border border-slate-200">
                                  {acc.name.charAt(0)}
                                </div>
                                <span className="font-bold text-slate-900">{acc.name}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-slate-500">{acc.email}</td>
                            <td className="py-3.5 px-4 font-mono font-medium text-slate-600-light bg-slate-100 px-2 py-0.5 rounded max-w-fit">{acc.password}</td>
                            <td className="py-3.5 px-4 text-slate-400">{acc.createdAt || 'Có sẵn'}</td>
                            <td className="py-3.5 px-4 text-center font-bold text-slate-700">{personalTasksCount} việc</td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  id={`btn-edit-account-${acc.email}`}
                                  onClick={() => handleOpenAccountModal(acc)}
                                  className="p-1 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded transition-colors"
                                  title="Sửa tài khoản"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  id={`btn-delete-account-${acc.email}`}
                                  onClick={() => handleDeleteAccount(acc.email)}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded transition-colors"
                                  title="Xóa tài khoản"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* MODAL 1: Add/Edit Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden transform scale-100 transition-all">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                {editingTask ? 'Chỉnh Sửa Tiến Độ Công Việc' : 'Giao Việc Mới Cho Kế Toán Viên'}
              </h3>
              <button
                onClick={() => setIsTaskModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="p-6 space-y-4">
              {/* Select accountant */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Nhân viên phụ trách
                </label>
                <select
                  id="form-task-accountant"
                  value={taskAccountantEmail}
                  onChange={(e) => setTaskAccountantEmail(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                >
                  {accountants.map(acc => (
                    <option key={acc.email} value={acc.email}>{acc.name} ({acc.email})</option>
                  ))}
                </select>
              </div>

              {/* Task description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Nội dung công việc
                </label>
                <textarea
                  id="form-task-desc"
                  rows={3}
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Nhập nội dung mô tả công việc cụ thể..."
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs placeholder-slate-400 outline-none"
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
                    id="form-task-type"
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as TaskType)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                  >
                    <option value="THUONG_XUYEN">Thường xuyên</option>
                    <option value="DOT_XUAT">Đột xuất</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Ngày giao việc
                  </label>
                  <input
                    id="form-task-assigned-date"
                    type="date"
                    value={taskAssignedDate}
                    onChange={(e) => setTaskAssignedDate(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                    required
                  />
                </div>
              </div>

              {/* Task completion Date */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Ngày hoàn thành (Bỏ trống nếu chưa xong)
                </label>
                <input
                  id="form-task-completed-date"
                  type="date"
                  value={taskCompletedDate}
                  onChange={(e) => setTaskCompletedDate(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              {/* Volume 0-100 */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                  <span>Khối lượng công việc (Độ nặng)</span>
                  <span className="text-blue-600 font-mono font-bold">Điểm số: {taskVolume}</span>
                </div>
                <input
                  id="form-task-volume"
                  type="range"
                  min="0"
                  max="100"
                  value={taskVolume}
                  onChange={(e) => setTaskVolume(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1 uppercase">
                  <span>Ít (0-30 điểm)</span>
                  <span>Trung bình (31-70 điểm)</span>
                  <span>Nhiều (71-100 điểm)</span>
                </div>
              </div>

              {/* Completion only editable if Completion Date is set */}
              {taskCompletedDate && (
                <div>
                  <div className="flex justify-between text-xs font-bold text-emerald-700 uppercase tracking-wide mb-1">
                    <span>Mức độ hoàn thành (%)</span>
                    <span className="text-emerald-600 font-mono font-bold">Tỷ lệ: {taskCompletion}%</span>
                  </div>
                  <input
                    id="form-task-completion"
                    type="range"
                    min="0"
                    max="100"
                    value={taskCompletion}
                    onChange={(e) => setTaskCompletion(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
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
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  id="btn-save-task-form"
                  type="submit"
                  className="px-5 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 shadow-md transition-colors"
                >
                  {editingTask ? 'Lưu thay đổi' : 'Giao việc ngay'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Add/Edit Account Modal */}
      {isAccountModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-slate-100 overflow-hidden transform scale-100 transition-all">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                {editingAccount ? 'Cập Nhật Tài Khoản' : 'Cấp Tài Khoản Mới'}
              </h3>
              <button
                onClick={() => setIsAccountModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="p-6 space-y-4">
              
              {/* Account Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Tên cán bộ kế toán
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400"><Users className="h-4 w-4" /></span>
                  <input
                    id="form-acc-name"
                    type="text"
                    value={accName}
                    onChange={(e) => setAccName(e.target.value)}
                    placeholder="Vd: Nguyễn Thị Lan"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Email đăng nhập
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400"><Mail className="h-4 w-4" /></span>
                  <input
                    id="form-acc-email"
                    type="email"
                    value={accEmail}
                    onChange={(e) => setAccEmail(e.target.value)}
                    placeholder="username@company.com"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs"
                    required
                    disabled={!!editingAccount} // Prevents changing key login easily without sync, although editable if handled
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Mật khẩu đăng nhập
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400"><Lock className="h-4 w-4" /></span>
                  <input
                    id="form-acc-password"
                    type="text" // Display plain text or password, leaders need simple review
                    value={accPassword}
                    onChange={(e) => setAccPassword(e.target.value)}
                    placeholder="Nhập mật khẩu login"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs"
                    required
                  />
                </div>
              </div>

              {accError && (
                <p className="bg-rose-50 text-rose-600 text-[10px] p-2.5 rounded-xl border border-rose-100 font-semibold">
                  ⚠️ {accError}
                </p>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAccountModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Đóng
                </button>
                <button
                  id="btn-save-acc-form"
                  type="submit"
                  className="px-5 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 shadow-md transition-colors"
                >
                  Lưu thiết lập
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
