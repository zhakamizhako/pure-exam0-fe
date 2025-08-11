<template>
  <a-config-provider :theme="{ token: { colorPrimary: '#1890ff' } }">
    <a-layout style="min-height: 100vh">
      <!-- Header -->


      <a-layout>
        <!-- Sidebar Navigation -->
        <a-layout-sider 
          v-model:collapsed="collapsed" 
          :trigger="null" 
          collapsible
          style="background: #fff"
        >
          <a-menu
            v-model:selectedKeys="selectedKeys"
            mode="inline"
            style="height: 100%; border-right: 0"
            @click="handleMenuClick"
          >
            <a-menu-item key="properties">
              <template #icon>
                <HomeOutlined />
              </template>
              Properties
            </a-menu-item>
            <a-menu-item key="agents">
              <template #icon>
                <UserOutlined />
              </template>
              Property Agents
            </a-menu-item>
            <a-menu-item key="notes">
              <template #icon>
                <FileTextOutlined />
              </template>
              Agent Notes
            </a-menu-item>
            <a-menu-item key="reminders">
              <template #icon>
                <BellOutlined />
              </template>
              Agent Reminders
            </a-menu-item>
          </a-menu>
        </a-layout-sider>

        <!-- Main Content -->
        <a-layout style="padding: 0 24px 24px">
          <a-breadcrumb style="margin: 16px 0">
            <a-breadcrumb-item>Home</a-breadcrumb-item>
            <a-breadcrumb-item>{{ getCurrentPageTitle() }}</a-breadcrumb-item>
          </a-breadcrumb>

          <a-layout-content
            style="
              padding: 22px;
              margin: 0;
              min-height: 280px;
              background: #fff;
              border-radius: 8px;
            "
          >
            <!-- Dynamic Component Rendering -->
            <component :is="currentComponent" />
          </a-layout-content>
        </a-layout>
      </a-layout>
    </a-layout>
  </a-config-provider>
</template>

<script setup>
import { ref, computed } from 'vue'
import { 
  HomeOutlined, 
  UserOutlined, 
  FileTextOutlined, 
  BellOutlined 
} from '@ant-design/icons-vue'
import PropertiesModule from './components/PropertiesModule.vue'
import AgentsModule from './components/AgentsModule.vue'
import NotesModule from './components/NotesModule.vue'
import RemindersModule from './components/RemindersModule.vue'

const collapsed = ref(false)
const selectedKeys = ref(['properties'])
const currentPage = ref('properties')

const components = {
  properties: PropertiesModule,
  agents: AgentsModule,
  notes: NotesModule,
  reminders: RemindersModule
}

const currentComponent = computed(() => {
  return components[currentPage.value] || PropertiesModule
})

const handleMenuClick = ({ key }) => {
  currentPage.value = key
  selectedKeys.value = [key]
}

const getCurrentPageTitle = () => {
  const titles = {
    properties: 'Properties',
    agents: 'Property Agents',
    notes: 'Agent Notes',
    reminders: 'Agent Reminders'
  }
  return titles[currentPage.value] || 'Properties'
}
</script>

<style>
#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.ant-layout-header {
  position: fixed;
  z-index: 1;
  width: 100%;
}

.ant-layout {
  /* margin-top: 64px; */
}

.ant-layout-sider {
  overflow: auto;
  height: calc(100vh - 64px);
  position: fixed;
  left: 0;
  top: 64px;
}

.ant-layout-content {
  margin-left: 200px;
}

.ant-layout-sider-collapsed + * .ant-layout-content {
  margin-left: 80px;
}
</style>
