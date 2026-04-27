<template>
  <div class="space-y-4 animate-in fade-in duration-500">
    
    <!-- Hero Section (Skromni) -->
    <div class="bg-white rounded border border-slate-200 p-6 relative overflow-hidden flex items-center justify-between">
      <div class="absolute top-0 left-0 w-full h-1 bg-[#1e88e5]"></div>
      <div class="relative z-10 flex items-center gap-5">
        <div class="w-12 h-12 bg-blue-50 text-blue-600 rounded flex items-center justify-center">
            <span class="material-icons text-3xl">verified_user</span>
        </div>
        <div>
            <h2 class="text-lg font-bold text-slate-800 tracking-tight">
                Xush kelibsiz, {{ userStore.user?.firstname || 'Foydalanuvchi' }}!
            </h2>
            <p class="text-slate-500 text-[13px] font-medium mt-0.5">
                {{ userStore.user?.role === 'Admin' ? 'EduTest Portal: Tizim administratorining nazorat paneli.' : (userStore.user?.role === 'Teacher' ? 'EduTest Portal: O\'quv jarayoni va testlar nazorati.' : 'EduTest Portal: O\'quv natijalari va test topshirish bo\'limi.') }}
            </p>
        </div>
      </div>
      <div class="hidden md:block">
          <span class="text-[11px] font-bold text-slate-400 uppercase tracking-widest border px-3 py-1 rounded bg-slate-50">Portal ruxsati: {{ userStore.user?.role || 'User' }}</span>
      </div>
    </div>

    <!-- Stats Grid (Compact) -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" :class="portalSettingsStore.compactCards ? 'gap-3' : 'gap-4'">
      <div v-for="stat in stats" :key="stat.title" 
           class="rounded bg-white border border-slate-200 hover:border-blue-300 transition-all group"
           :class="portalSettingsStore.compactCards ? 'p-4' : 'p-5'">
        <div class="flex items-center gap-4">
          <div :class="`${portalSettingsStore.compactCards ? 'w-9 h-9' : 'w-10 h-10'} rounded ${stat.color} flex items-center justify-center text-white shrink-0 opacity-80 group-hover:opacity-100 transition-opacity` ">
            <span class="material-icons text-xl">{{ stat.icon }}</span>
          </div>
          <div>
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-tight block">{{ stat.title }}</span>
            <span class="font-black text-slate-800" :class="portalSettingsStore.compactCards ? 'text-xl' : 'text-2xl'">{{ stat.value }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Access Sections (Structured like List) -->
    <div class="grid grid-cols-1 lg:grid-cols-3 mt-6" :class="portalSettingsStore.compactCards ? 'gap-3' : 'gap-4'">
      <div @click="$router.push('/tests')" class="bg-white rounded border border-slate-200 flex items-center gap-4 hover:border-blue-400 transition-all cursor-pointer group" :class="portalSettingsStore.compactCards ? 'p-3' : 'p-4'">
        <div class="bg-slate-100 text-blue-600 rounded flex items-center justify-center group-hover:bg-blue-50" :class="portalSettingsStore.compactCards ? 'w-9 h-9' : 'w-10 h-10'">
          <span class="material-icons">assignment</span>
        </div>
        <div>
          <h3 class="text-[14px] font-bold text-slate-800 group-hover:text-blue-600">Testlar bo'limi</h3>
          <p class="text-[11px] text-slate-400">Barcha mavjud testlarni ko'rish</p>
        </div>
      </div>

      <div @click="$router.push('/tasks')" class="bg-white rounded border border-slate-200 flex items-center gap-4 transition-all cursor-pointer group relative overflow-hidden"
           :class="[portalSettingsStore.compactCards ? 'p-3' : 'p-4', portalSettingsStore.highlightAssignments ? 'hover:border-teal-500 border-teal-300 shadow-md shadow-teal-100/70' : 'hover:border-teal-400']">
        <div v-if="portalSettingsStore.highlightAssignments" class="absolute top-0 left-0 h-full w-1 bg-gradient-to-b from-teal-400 to-emerald-500"></div>
        <div class="bg-slate-100 text-teal-600 rounded flex items-center justify-center group-hover:bg-teal-50" :class="portalSettingsStore.compactCards ? 'w-9 h-9' : 'w-10 h-10'">
          <span class="material-icons">inventory_2</span>
        </div>
        <div>
          <h3 class="text-[14px] font-bold text-slate-800 group-hover:text-teal-600">Topshiriqlar</h3>
          <p class="text-[11px] text-slate-400">{{ portalSettingsStore.highlightAssignments ? "Yangi vazifalar ajratib ko'rsatilgan" : "Yuborilgan vazifalar nazorati" }}</p>
        </div>
        <span v-if="portalSettingsStore.highlightAssignments" class="ml-auto rounded-full bg-teal-50 px-2 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-teal-600">Fokus</span>
      </div>

      <div @click="$router.push('/analysis')" class="bg-white rounded border border-slate-200 flex items-center gap-4 hover:border-orange-400 transition-all cursor-pointer group" :class="portalSettingsStore.compactCards ? 'p-3' : 'p-4'">
        <div class="bg-slate-100 text-orange-600 rounded flex items-center justify-center group-hover:bg-orange-50" :class="portalSettingsStore.compactCards ? 'w-9 h-9' : 'w-10 h-10'">
          <span class="material-icons">bar_chart</span>
        </div>
        <div>
          <h3 class="text-[14px] font-bold text-slate-800 group-hover:text-orange-600">Statistika</h3>
          <p class="text-[11px] text-slate-400">Umumiy ko'rsatkichlar tahlili</p>
        </div>
      </div>
    </div>

    <!-- New Assignments Section -->
    <div v-if="apiData.recentAssignments.length > 0" class="mt-8">
        <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <span class="w-2 h-4 bg-teal-500 rounded-full"></span>
                {{ userStore.user?.role === 'Student' ? 'Yangi topshiriqlar' : 'Oxirgi qo\'shilgan topshiriqlar' }}
            </h3>
            <button @click="$router.push('/tasks')" class="text-[11px] font-bold text-teal-600 hover:underline px-2">Hammasini ko'rish</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" :class="portalSettingsStore.compactCards ? 'gap-3' : 'gap-4'">
            <div v-for="assignment in apiData.recentAssignments.slice(0, 3)" :key="assignment.id"
                @click="$router.push('/tasks')"
                class="bg-gradient-to-br from-teal-50 via-white to-emerald-50 rounded border border-teal-200 transition-all cursor-pointer group relative overflow-hidden"
                :class="[portalSettingsStore.compactCards ? 'p-4' : 'p-5', portalSettingsStore.highlightAssignments ? 'ring-1 ring-teal-200 hover:border-teal-500 hover:shadow-lg hover:shadow-teal-100/60' : 'hover:border-teal-400']">
                <div class="absolute top-0 left-0 w-full h-1 bg-teal-500"></div>
                <div v-if="portalSettingsStore.highlightAssignments" class="absolute right-4 top-4 rounded-full bg-white/90 px-2 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-teal-600 shadow-sm">Yangi</div>
                <div class="absolute top-0 right-0 p-2 opacity-10">
                    <span class="material-icons text-5xl">inventory_2</span>
                </div>
                <h4 class="text-[14px] font-bold text-slate-800 group-hover:text-teal-700 truncate mb-2">{{ assignment.name }}</h4>
                <p class="text-[11px] text-slate-500 line-clamp-2 min-h-[32px]">{{ assignment.description || 'Topshiriq tavsifi kiritilmagan' }}</p>
                <div class="flex items-center gap-3 text-[11px] text-slate-400 font-medium mt-3">
                    <span class="flex items-center gap-1"><span class="material-icons text-xs">person</span> {{ assignment.teacher?.firstname }} {{ assignment.teacher?.lastname }}</span>
                    <span class="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span>{{ formatDate(assignment.deadline) || 'Muddat ochiq' }}</span>
                </div>
            </div>
        </div>
    </div>

    <!-- New Tests Section -->
    <div v-if="apiData.recentTests.length > 0" class="mt-8">
        <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <span class="w-2 h-4 bg-blue-500 rounded-full"></span>
                {{ userStore.user?.role === 'Student' ? 'Yangi testlar' : 'Oxirgi qo\'shilgan testlar' }}
            </h3>
            <button @click="$router.push('/tests')" class="text-[11px] font-bold text-blue-500 hover:underline px-2">Hammasini ko'rish</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" :class="portalSettingsStore.compactCards ? 'gap-3' : 'gap-4'">
            <div v-for="test in apiData.recentTests.slice(0, 3)" :key="test.id" 
                @click="$router.push('/tests')"
                class="bg-white rounded border border-slate-200 hover:border-blue-400 transition-all cursor-pointer group relative overflow-hidden"
                :class="portalSettingsStore.compactCards ? 'p-4' : 'p-5'">
                <div class="absolute top-0 right-0 p-2 opacity-5">
                    <span class="material-icons text-5xl">assignment</span>
                </div>
                <h4 class="text-[14px] font-bold text-slate-800 group-hover:text-blue-600 truncate mb-1">{{ test.name }}</h4>
                <div class="flex items-center gap-3 text-[11px] text-slate-400 font-medium">
                    <span class="flex items-center gap-1"><span class="material-icons text-xs">person</span> {{ test.teacher?.firstname }} {{ test.teacher?.lastname }}</span>
                    <span class="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span>{{ test.duration }} min</span>
                </div>
            </div>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useUserStore } from '../stores/user';
import { usePortalSettingsStore } from '../stores/portalSettings';
import api from '../api';

const userStore = useUserStore();
const portalSettingsStore = usePortalSettingsStore();
const apiData = ref({
    testCount: 0,
    userCount: 0,
    studentCount: 0,
    teacherCount: 0,
    resultCount: 0,
    averageScore: 0,
    pendingTaskCount: 0,
    completedTaskCount: 0,
    recentTests: [],
    assignmentCount: 0,
    submissionCount: 0,
    recentAssignments: []
});

const loadStats = async () => {
    try {
        const [testsRes, assignmentsRes] = await Promise.all([
            api.get('/tests/stats'),
            api.get('/assignments/stats')
        ]);
        apiData.value = {
            ...testsRes.data,
            assignmentCount: assignmentsRes.data?.assignmentCount || 0,
            submissionCount: assignmentsRes.data?.submissionCount || 0,
            recentAssignments: assignmentsRes.data?.recentAssignments || []
        };
    } catch (e) {
        console.error('Failed to load stats:', e);
    }
}

const allStats = computed(() => [
  { title: "Jami foydalanuvchilar", value: apiData.value.userCount, icon: 'people', color: 'bg-blue-500', roles: ['Admin'] },
  { title: "O'qituvchilar", value: apiData.value.teacherCount, icon: 'person_search', color: 'bg-indigo-500', roles: ['Admin'] },
  { title: "Talabalar", value: apiData.value.studentCount, icon: 'school', color: 'bg-green-500', roles: ['Admin'] },
  { title: "Mening testlarim", value: apiData.value.testCount, icon: 'assignment', color: 'bg-blue-600', roles: ['Student'] },
  { title: "Topshiriqlarim", value: apiData.value.assignmentCount, icon: 'inventory_2', color: 'bg-teal-500', roles: ['Student'] },
  { title: "O'rtacha ball", value: `${apiData.value.averageScore}%`, icon: 'leaderboard', color: 'bg-orange-500', roles: ['Student'] },
  { title: "Jami testlar", value: apiData.value.testCount, icon: 'assignment', color: 'bg-blue-600', roles: ['Admin', 'Teacher'] },
  { title: 'Topshiriqlar', value: apiData.value.assignmentCount, icon: 'inventory_2', color: 'bg-teal-500', roles: ['Admin', 'Teacher'] },
  { title: 'Umumiy natijalar', value: `${apiData.value.averageScore}%`, icon: 'show_chart', color: 'bg-orange-500', roles: ['Admin', 'Teacher'] },
]);

const stats = computed(() => {
    return allStats.value.filter(s => s.roles.includes(userStore.user?.role))
});

onMounted(loadStats);
onMounted(() => portalSettingsStore.load(userStore.user?.id));

const formatDate = (d) => d ? new Date(d).toLocaleString('uz-UZ', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit', hour12: false }) : ''
</script>

<style scoped>
.animate-in {
    animation: fadeIn 0.8s ease-out;
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}
</style>
