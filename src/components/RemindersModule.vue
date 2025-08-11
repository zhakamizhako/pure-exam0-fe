<template>
    <div>
      <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center">
        <h2>Agent Reminders Management</h2>
        <a-button type="primary" @click="showAddModal">
          <template #icon><PlusOutlined /></template>
          Add Reminder
        </a-button>
      </div>
  
      <!-- Reminders Table -->
      <a-table 
        :columns="columns" 
        :data-source="reminders" 
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'date'">
            <a-tag :color="isOverdue(record.date) ? 'red' : isPending(record.date) ? 'orange' : 'green'">
              {{ formatDate(record.date) }}
            </a-tag>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="isOverdue(record.date) ? 'red' : isPending(record.date) ? 'orange' : 'green'">
              {{ getStatus(record.date) }}
            </a-tag>
          </template>
          <template v-if="column.key === 'actions'">
            <a-space>
              <a-button size="small" @click="editReminder(record)">Edit</a-button>
              <a-popconfirm
                title="Are you sure you want to delete this reminder?"
                @confirm="deleteReminder(record.id)"
              >
                <a-button size="small" danger>Delete</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
  
      <!-- Add/Edit Modal -->
      <a-modal
        v-model:open="modalVisible"
        :title="editingReminder ? 'Edit Reminder' : 'Add Reminder'"
        @ok="handleSubmit"
        @cancel="handleCancel"
        width="600px"
      >
        <a-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          layout="vertical"
        >
          <a-form-item label="Agent" name="agent_id">
            <a-select v-model:value="formData.agent_id" placeholder="Select agent">
              <a-select-option v-for="agent in agents" :key="agent.id" :value="agent.id">
                {{ `${agent.firstName} ${agent.lastName}` }}
              </a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="Related Memo" name="memo_id">
            <a-select v-model:value="formData.memo_id" placeholder="Select related memo (optional)" allow-clear>
              <a-select-option v-for="memo in memos" :key="memo.id" :value="memo.id">
                {{ memo.notes.substring(0, 50) }}{{ memo.notes.length > 50 ? '...' : '' }}
              </a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="Reminder Date" name="date">
            <a-date-picker 
              v-model:value="formData.date" 
              style="width: 100%"
              show-time
              format="YYYY-MM-DD HH:mm"
              placeholder="Select reminder date and time"
            />
          </a-form-item>
        </a-form>
      </a-modal>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, onMounted } from 'vue'
  import { message } from 'ant-design-vue'
  import { PlusOutlined } from '@ant-design/icons-vue'
  import dayjs from 'dayjs'
  import { remindersApi, agentsApi, notesApi } from '../api'
  
  const loading = ref(false)
  const modalVisible = ref(false)
  const editingReminder = ref(null)
  const formRef = ref()
  
  const reminders = ref([])
  const agents = ref([])
  const memos = ref([])
  
  const formData = reactive({
    agent_id: null,
    memo_id: null,
    date: null
  })
  
  const rules = {
    agent_id: [{ required: true, message: 'Please select an agent' }],
    date: [{ required: true, message: 'Please select reminder date' }]
  }
  
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: 'Agent',
      key: 'agent',
      customRender: (record) => {
        
        return getAgentName(record.value.agent_id)
    }
    },
    {
      title: 'Related Memo',
      key: 'memo',
      customRender: (record) => {
        
        return getMemoTitle(record.value.memo_id)
    }
    },
    {
      title: 'Reminder Date',
      dataIndex: 'date',
      key: 'date'
    },
    {
      title: 'Status',
      key: 'status'
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150
    }
  ]
  
  const getAgentName = (agentId) => {
    const agent = agents.value.find(a => a.id === agentId)
    return agent ? `${agent.firstName} ${agent.lastName}` : 'Unknown Agent'
  }
  
  const getMemoTitle = (memoId) => {
    if (!memoId) return 'No memo'
    const memo = memos.value.find(m => m.id === memoId)
    return memo ? memo.notes.substring(0, 30) + '...' : 'Unknown Memo'
  }
  
  const formatDate = (date) => {
    return dayjs(date).format('MMM DD, YYYY HH:mm')
  }
  
  const isOverdue = (date) => {
    return dayjs(date).isBefore(dayjs())
  }
  
  const isPending = (date) => {
    const now = dayjs()
    const reminderDate = dayjs(date)
    return reminderDate.isAfter(now) && reminderDate.isBefore(now.add(7, 'day'))
  }
  
  const getStatus = (date) => {
    if (isOverdue(date)) return 'OVERDUE'
    if (isPending(date)) return 'PENDING'
    return 'SCHEDULED'
  }
  
  const loadReminders = async () => {
    try {
      loading.value = true
      const response = await remindersApi.getAll()
      reminders.value = response.data
    } catch (error) {
      console.error('Error loading reminders:', error)
      message.error('Failed to load reminders')
    } finally {
      loading.value = false
    }
  }
  
  const loadAgents = async () => {
    try {
      const response = await agentsApi.getAll()
      agents.value = response.data
    } catch (error) {
      console.error('Error loading agents:', error)
      message.error('Failed to load agents')
    }
  }
  
  const loadMemos = async () => {
    try {
      const response = await notesApi.getAll()
      memos.value = response.data
    } catch (error) {
      console.error('Error loading memos:', error)
      message.error('Failed to load memos')
    }
  }
  
  const showAddModal = () => {
    editingReminder.value = null
    formData.agent_id = null
    formData.memo_id = null
    formData.date = null
    modalVisible.value = true
  }
  
  const editReminder = (reminder) => {
    editingReminder.value = reminder
    formData.agent_id = reminder.agent_id
    formData.memo_id = reminder.memo_id
    formData.date = dayjs(reminder.date)
    modalVisible.value = true
  }
  
  const handleSubmit = async () => {
    try {
      await formRef.value.validate()
      loading.value = true
      
      const submitData = {
        agent_id: formData.agent_id,
        memo_id: formData.memo_id,
        date: formData.date.toISOString()
      }
      
      if (editingReminder.value) {
        await remindersApi.update(editingReminder.value.id, submitData)
        message.success('Reminder updated successfully')
      } else {
        await remindersApi.create(submitData)
        message.success('Reminder added successfully')
      }
      
      modalVisible.value = false
      await loadReminders() // Reload data from backend
    } catch (error) {
      console.error('Error saving reminder:', error)
      message.error('Failed to save reminder')
    } finally {
      loading.value = false
    }
  }
  
  const handleCancel = () => {
    modalVisible.value = false
  }
  
  const deleteReminder = async (id) => {
    try {
      loading.value = true
      await remindersApi.delete(id)
      message.success('Reminder deleted successfully')
      await loadReminders() // Reload data from backend
    } catch (error) {
      console.error('Error deleting reminder:', error)
      message.error('Failed to delete reminder')
    } finally {
      loading.value = false
    }
  }
  
  onMounted(() => {
    loadReminders()
    loadAgents()
    loadMemos()
  })
  </script>
  