<template>
  <div class="app-shell flex h-screen font-inter overflow-hidden transition-colors">

    <!-- SIDEBAR (HEMIS STYLE DARK) -->
    <aside
      class="app-sidebar w-[260px] flex flex-col h-full z-50 transition-all duration-300 shadow-xl shadow-black/10 shrink-0"
      :class="[isMobile && !isSidebarOpen ? '-translate-x-full' : 'translate-x-0', isMobile ? 'fixed' : 'relative']"
    >
      <!-- BRAND LOGO -->
      <div class="h-16 flex items-center px-6 text-white shrink-0 shadow-sm" :style="{ background: themeStore.isDark ? 'linear-gradient(135deg, #0f766e 0%, #0f172a 100%)' : 'linear-gradient(135deg, #1e88e5 0%, #0f766e 100%)' }">
        <span class="text-lg font-bold tracking-tight uppercase">EduTest Portal</span>
      </div>

      <!-- NAVIGATION MENU -->
      <nav class="flex-1 overflow-y-auto py-4 px-2 space-y-0.5 custom-sidebar-scroll">
        <router-link
          v-for="item in filteredMenuItems"
          :key="item.path"
          :to="item.path"
          class="group flex items-center gap-3 px-4 py-2.5 rounded transition-all duration-200"
          :class="[
            $route.path === item.path
              ? 'bg-white/10 text-white font-medium border-l-[3px] border-cyan-300 shadow-sm'
              : 'text-[var(--app-sidebar-text)] hover:bg-white/10 hover:text-white'
          ]"
        >
          <span class="material-icons text-[20px]" :class="$route.path === item.path ? 'text-cyan-300' : 'text-[var(--app-sidebar-text)] group-hover:text-white'">
            {{ item.icon }}
          </span>
          <span class="text-[13px] font-bold uppercase tracking-tight">{{ item.label }}</span>
        </router-link>
      </nav>

      <!-- LOGOUT AT BOTTOM -->
      <div class="p-4 mt-auto border-t border-white/10 bg-black/10 backdrop-blur-sm">
        <button @click="logout" class="flex items-center gap-3 px-4 py-2 text-[var(--app-sidebar-text)] hover:text-white hover:bg-white/10 rounded-xl transition-all w-full text-[13px] font-bold uppercase group">
          <span class="material-icons text-[18px] group-hover:scale-110 transition-transform">logout</span>
          Chiqish
        </button>
      </div>
    </aside>

    <!-- MAIN CONTENT AREA -->
    <div class="flex-1 flex flex-col h-screen overflow-hidden relative">
      
      <!-- TOP NAVIGATION BAR -->
      <header class="app-header h-16 px-6 flex items-center justify-between z-30 sticky top-0 backdrop-blur-xl transition-colors">
          <!-- Left side: Breadcrumbs -->
          <div class="flex items-center gap-4">
              <button 
                v-if="isMobile"
                @click="toggleSidebar" 
                class="app-surface-soft p-2 rounded-xl border focus:outline-none"
              >
                <span class="material-icons">menu</span>
              </button>

              <div class="hidden md:flex items-center gap-2 text-[11px] text-slate-400 font-bold uppercase tracking-tight">
                <span class="material-icons text-sm">home</span>
                <span class="cursor-pointer transition-colors hover:text-cyan-500">Bosh sahifa</span>
                <span v-if="$route.path !== '/home'" class="flex items-center gap-2">
                    <span class="material-icons text-xs">chevron_right</span>
                    <span class="text-slate-600">{{ getCurrentPageLabel }}</span>
                </span>
              </div>
          </div>

          <!-- Right side: User info & notifications -->
          <div class="flex items-center gap-6">
              <div class="flex items-center gap-5 border-r border-slate-200 pr-5">
                <!-- Notifications -->
                <div class="relative group cursor-pointer p-1" @click="toggleNotifications">
                  <span class="material-icons text-slate-400 group-hover:text-blue-500 transition-colors text-xl">notifications</span>
                  <span v-if="unseenNotificationCount > 0" class="absolute top-0 right-0 min-w-[16px] h-4 px-1 bg-red-500 text-[10px] text-white flex items-center justify-center rounded-full border-2 border-white">{{ unseenNotificationCount }}</span>
                  
                  <!-- Dropdown -->
                  <div v-if="showNotifDropdown" @click.stop class="app-surface absolute right-0 mt-3 w-80 rounded-2xl border shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div class="app-surface-soft px-5 py-4 border-b flex justify-between items-center">
                        <span class="text-[11px] font-black text-slate-800 uppercase tracking-widest">Bildirishnomalar</span>
                        <button @click="markNotificationsSeen" class="text-[10px] text-blue-500 font-bold hover:underline">O'qildi</button>
                    </div>
                    <div class="max-h-80 overflow-y-auto custom-sidebar-scroll">
                        <div v-if="notifications.length === 0" class="p-8 text-center app-text-muted">
                            <span class="material-icons text-4xl opacity-10 mb-2">notifications_none</span>
                            <p class="text-[11px] font-bold uppercase tracking-tight">Xabarlar yo'q</p>
                        </div>
                        <div v-for="(notif, i) in notifications" :key="i" class="p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors flex gap-3">
                            <div class="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 shadow-sm">
                                <span class="material-icons text-sm">{{ notif.icon || 'info' }}</span>
                            </div>
                            <div>
                                <p class="text-[12px] font-bold text-slate-700 leading-tight">{{ notif.title }}</p>
                                <p class="text-[10px] text-slate-500 mt-1">{{ notif.time }}</p>
                            </div>
                        </div>
                    </div>
                  </div>
                </div>
              <button @click="themeStore.toggleTheme()" class="flex items-center gap-2 rounded-full border px-3 py-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all" :class="themeStore.isDark ? 'border-slate-700 bg-slate-800 text-amber-300 hover:bg-slate-700' : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'">
                <span class="material-icons text-sm">{{ themeStore.isDark ? 'light_mode' : 'dark_mode' }}</span>
                <span>{{ themeStore.isDark ? 'Kunduzgi' : 'Tungi' }}</span>
              </button>
              <div class="text-[11px] font-black app-text-muted uppercase cursor-pointer hover:text-blue-500 transition-colors tracking-widest">O'zbekcha</div>
              </div>
              
              <div class="flex items-center gap-3">
                  <div class="flex flex-col text-right">
                      <span class="text-[13px] font-bold text-slate-700 uppercase leading-none">
                        {{ userStore.user?.firstname }} {{ userStore.user?.lastname }}
                        <template v-if="!userStore.user?.firstname">Portal Admin</template>
                      </span>
                      <span class="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-tight">
                        {{ userStore.user?.role || 'Administrator' }}
                      </span>
                  </div>
                  <div class="app-surface-soft w-9 h-9 rounded-xl flex items-center justify-center border overflow-hidden shrink-0 shadow-sm relative group">
                      <img v-if="userStore.user?.image" :src="userStore.user?.image" class="w-full h-full object-cover" />
                      <div v-else class="w-full h-full bg-slate-200 text-slate-500 flex items-center justify-center text-sm font-bold">
                        {{ (userStore.user?.firstname || 'A').charAt(0).toUpperCase() }}
                      </div>
                  </div>
              </div>
          </div>
      </header>

      <!-- CONTENT VIEW -->
      <main class="flex-1 overflow-y-auto p-4 lg:p-6 scroll-smooth transition-colors" :class="themeStore.isDark ? 'bg-slate-950' : 'bg-[var(--app-bg-soft)]'">
        <div class="mx-auto w-full max-w-[1600px]">
            <transition name="fade" mode="out-in">
              <router-view />
            </transition>
            
            <!-- Footer info -->
            <footer class="mt-8 mb-4 pt-4 border-t app-border text-[10px] app-text-muted flex justify-between tracking-widest uppercase font-bold">
                <span>Dastur versiyasi 1.0.0 / Sana: {{ new Date().toLocaleDateString() }}</span>
                <span>EduTest Portal &copy; 2026</span>
            </footer>
        </div>
      </main>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue';
import { useUserStore } from '../stores/user';
import { useThemeStore } from '../stores/theme';
import { usePortalSettingsStore } from '../stores/portalSettings';
import api from '../api';

const userStore = useUserStore();
const themeStore = useThemeStore();
const portalSettingsStore = usePortalSettingsStore();
const isSidebarOpen = ref(true); 
const isMobile = ref(false);
const showNotifDropdown = ref(false);
const notifications = ref([]);
const unseenNotificationCount = ref(0);

const getSeenNotificationsKey = () => `seen_notifications_${userStore.user?.id || 'guest'}`;

const markNotificationsSeen = () => {
    const ids = notifications.value.map(item => item.id);
    localStorage.setItem(getSeenNotificationsKey(), JSON.stringify(ids));
    unseenNotificationCount.value = 0;
};

const loadNotifications = async () => {
    if (userStore.user?.role === 'Student') {
        try {
            const [testsRes, assignmentsRes] = await Promise.all([
                api.get('/tests/stats'),
                api.get('/assignments/stats')
            ]);
            const seenIds = JSON.parse(localStorage.getItem(getSeenNotificationsKey()) || '[]');
            const testNotifications = (testsRes.data?.recentTests || []).map(t => ({
                id: `test-${t.id}-${t.createdAt || ''}`,
                title: `Yangi test: ${t.name}`,
                createdAt: t.createdAt || new Date().toISOString(),
                time: new Date(t.createdAt || Date.now()).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }),
                icon: 'new_releases'
            }));
            const assignmentNotifications = (assignmentsRes.data?.recentAssignments || []).map(a => ({
                id: `assignment-${a.id}-${a.createdAt || ''}`,
                title: `Yangi topshiriq: ${a.name}`,
                createdAt: a.createdAt || new Date().toISOString(),
                time: new Date(a.createdAt || Date.now()).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }),
                icon: 'inventory_2'
            }));
            notifications.value = [...assignmentNotifications, ...testNotifications]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            unseenNotificationCount.value = notifications.value.filter(item => !seenIds.includes(item.id)).length;
        } catch (e) {
            console.error('Failed to load notifications');
        }
    } else {
        notifications.value = [
            { title: "Tizimga xush kelibsiz!", time: "Hozir", icon: "how_to_reg" }
        ];
    }
};

const toggleNotifications = () => {
    showNotifDropdown.value = !showNotifDropdown.value;
    if (showNotifDropdown.value && portalSettingsStore.autoMarkNotifications) {
        markNotificationsSeen();
    }
};

const menuItems = [
  { path: '/home', label: 'Bosh sahifa', icon: 'grid_view' },
  { path: '/user', label: 'Foydalanuvchilar', icon: 'people_outline', adminOnly: true },
  { path: '/structure', label: 'Tizim tuzilmasi', icon: 'account_tree', adminOnly: true },
  { path: '/tests', label: 'Testlar', icon: 'assignment' },
  { path: '/tasks', label: 'Topshiriqlar', icon: 'inventory_2' },
  { path: '/analysis', label: 'Umumiy tahlil', icon: 'bar_chart' },
  { path: '/settings', label: 'Sozlamalar', icon: 'settings' },
];

const filteredMenuItems = computed(() => {
    return menuItems.filter(item => {
        if (item.adminOnly) return userStore.user?.role === 'Admin'
        return true
    })
})

const getCurrentPageLabel = computed(() => {
    const path = window.location.pathname;
    const activeRoute = menuItems.find(item => item.path === path || path.includes(item.path));
    return activeRoute ? activeRoute.label : 'Sahifa';
})

function logout() {
    if (confirm("Rostdan ham tizimdan chiqmoqchimisiz?")) {
        localStorage.clear();
        sessionStorage.clear();
        userStore.$reset();
        window.location.reload();
    }
}

function checkMobile() {
    isMobile.value = window.innerWidth < 1024;
    if (!isMobile.value) isSidebarOpen.value = true;
    else isSidebarOpen.value = false;
}

function toggleSidebar() {
    isSidebarOpen.value = !isSidebarOpen.value;
}

onMounted(() => {
    portalSettingsStore.load(userStore.user?.id);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    loadNotifications();
});

onBeforeUnmount(() => {
    window.removeEventListener('resize', checkMobile);
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

.font-inter {
    font-family: 'Inter', sans-serif;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.custom-sidebar-scroll::-webkit-scrollbar {
    width: 4px;
}
.custom-sidebar-scroll::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
}
.custom-sidebar-scroll::-webkit-scrollbar-track {
    background: transparent;
}
</style>
