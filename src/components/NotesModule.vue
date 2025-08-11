<template>
    <div>
      <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center">
        <h2>Agent Notes Management</h2>
        <a-button type="primary" @click="showAddModal">
          <template #icon><PlusOutlined /></template>
          Add Note
        </a-button>
      </div>
  
      <!-- Notes Table -->
      <a-table 
        :columns="columns" 
        :data-source="notes" 
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'notes'">
            <div style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">
              {{ record.notes }}
            </div>
          </template>
          <template v-if="column.key === 'created_at'">
            {{ formatDate(record.created_at) }}
          </template>
          <template v-if="column.key === 'actions'">
            <a-space>
              <a-button size="small" @click="viewNote(record)">View</a-button>
              <a-button size="small" @click="editNote(record)">Edit</a-button>
              <a-popconfirm
                title="Are you sure you want to delete this note?"
                @confirm="deleteNote(record.id)"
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
        :title="editingNote ? 'Edit Note' : 'Add Note'"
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
          <a-form-item label="Notes" name="notes">
            <a-textarea 
              v-model:value="formData.notes" 
              placeholder="Enter notes" 
              :rows="6"
              show-count
              :maxlength="1000"
            />
          </a-form-item>
        </a-form>
      </a-modal>
  
      <!-- View Modal -->
      <a-modal
        v-model:open="viewModalVisible"
        title="View Note"
        :footer="null"
        width="600px"
      >
        <div v-if="viewingNote">
          <a-descriptions :column="1" bordered>
            <a-descriptions-item label="Agent">
              {{ getAgentName(viewingNote.agent_id) }}
            </a-descriptions-item>
            <a-descriptions-item label="Created">
              {{ formatDate(viewingNote.created_at) }}
            </a-descriptions-item>
            <a-descriptions-item label="Last Updated">
              {{ formatDate(viewingNote.updated_at) }}
            </a-descriptions-item>
          </a-descriptions>
          <div style="margin-top: 16px">
            <h4>Notes:</h4>
            <div style="background: #f5f5f5; padding: 12px; border-radius: 4px; white-space: pre-wrap">
              {{ viewingNote.notes }}
            </div>
          </div>
        </div>
      </a-modal>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, onMounted } from 'vue'
  import { message } from 'ant-design-vue'
  import { PlusOutlined } from '@ant-design/icons-vue'
  import { notesApi, agentsApi } from '../api'
  
  const loading = ref(false)
  const modalVisible = ref(false)
  const viewModalVisible = ref(false)
  const editingNote = ref(null)
  const viewingNote = ref(null)
  const formRef = ref()
  
  const notes = ref([])
  const agents = ref([])
  
  const formData = reactive({
    agent_id: null,
    notes: ''
  })
  
  const rules = {
    agent_id: [{ required: true, message: 'Please select an agent' }],
    notes: [{ required: true, message: 'Please enter notes' }]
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
      customRender: (record) => getAgentName(record.value.agent_id)
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      key: 'notes'
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 120
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 180
    }
  ]
  
  const getAgentName = (agentId) => {
    const agent = agents.value.find(a => a.id === agentId)
    return agent ? `${agent.firstName} ${agent.lastName}` : 'Unknown Agent'
  }
  
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString()
  }
  
  const loadNotes = async () => {
    try {
      loading.value = true
      const response = await notesApi.getAll()
      notes.value = response.data
    } catch (error) {
      console.error('Error loading notes:', error)
      message.error('Failed to load notes')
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
  
  const showAddModal = () => {
    editingNote.value = null
    formData.agent_id = null
    formData.notes = ''
    modalVisible.value = true
  }
  
  const editNote = (note) => {
    editingNote.value = note
    formData.agent_id = note.agent_id
    formData.notes = note.notes
    modalVisible.value = true
  }
  
  const viewNote = (note) => {
    viewingNote.value = note
    viewModalVisible.value = true
  }
  
  const handleSubmit = async () => {
    try {
      await formRef.value.validate()
      loading.value = true
      
      if (editingNote.value) {
        await notesApi.update(editingNote.value.id, formData)
        message.success('Note updated successfully')
      } else {
        await notesApi.create(formData)
        message.success('Note added successfully')
      }
      
      modalVisible.value = false
      await loadNotes() // Reload data from backend
    } catch (error) {
      console.error('Error saving note:', error)
      message.error('Failed to save note')
    } finally {
      loading.value = false
    }
  }
  
  const handleCancel = () => {
    modalVisible.value = false
  }
  
  const deleteNote = async (id) => {
    try {
      loading.value = true
      await notesApi.delete(id)
      message.success('Note deleted successfully')
      await loadNotes() // Reload data from backend
    } catch (error) {
      console.error('Error deleting note:', error)
      message.error('Failed to delete note')
    } finally {
      loading.value = false
    }
  }
  
  onMounted(() => {
    loadNotes()
    loadAgents()
  })
  </script>
  