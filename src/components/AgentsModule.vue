<template>
    <div>
      <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center">
        <h2>Property Agents Management</h2>
        <a-button type="primary" @click="showAddModal">
          <template #icon><PlusOutlined /></template>
          Add Agent
        </a-button>
      </div>
  
      <!-- Agents Table -->
      <a-table 
        :columns="columns" 
        :data-source="agents" 
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'active' ? 'green' : 'red'">
              {{ record.status.toUpperCase() }}
            </a-tag>
          </template>
          <template v-if="column.key === 'actions'">
            <a-space>
              <a-button size="small" @click="editAgent(record)">Edit</a-button>
              <a-popconfirm
                title="Are you sure you want to delete this agent?"
                @confirm="deleteAgent(record.id)"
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
        :title="editingAgent ? 'Edit Agent' : 'Add Agent'"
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
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="First Name" name="firstName">
                <a-input v-model:value="formData.firstName" placeholder="Enter first name" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="Last Name" name="lastName">
                <a-input v-model:value="formData.lastName" placeholder="Enter last name" />
              </a-form-item>
            </a-col>
          </a-row>
          <a-form-item label="Email" name="email">
            <a-input v-model:value="formData.email" placeholder="Enter email address" />
          </a-form-item>
          <a-form-item label="Mobile Number" name="mobileNumber">
            <a-input v-model:value="formData.mobileNumber" placeholder="Enter mobile number" />
          </a-form-item>
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="Property" name="property_id">
                <a-select v-model:value="formData.property_id" placeholder="Select property">
                  <a-select-option v-for="property in properties" :key="property.id" :value="property.id">
                    {{ property.name }}
                  </a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="Status" name="status">
                <a-select v-model:value="formData.status" placeholder="Select status">
                  <a-select-option value="active">Active</a-select-option>
                  <a-select-option value="inactive">Inactive</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </a-modal>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, onMounted } from 'vue'
  import { message } from 'ant-design-vue'
  import { PlusOutlined } from '@ant-design/icons-vue'
  import { agentsApi, propertiesApi } from '../api'
  
  const loading = ref(false)
  const modalVisible = ref(false)
  const editingAgent = ref(null)
  const formRef = ref()
  
  const agents = ref([])
  const properties = ref([])
  
  const formData = reactive({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    status: 'active',
    property_id: null
  })
  
  const rules = {
    firstName: [{ required: true, message: 'Please enter first name' }],
    lastName: [{ required: true, message: 'Please enter last name' }],
    email: [
      { required: true, message: 'Please enter email address' },
      { type: 'email', message: 'Please enter a valid email address' }
    ],
    mobileNumber: [{ required: true, message: 'Please enter mobile number' }],
    property_id: [{ required: true, message: 'Please select a property' }],
    status: [{ required: true, message: 'Please select status' }]
  }
  
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: 'Name',
      key: 'name',
      customRender: (record) => { 
        
        return `${record.value.firstName} ${record.value.lastName}`}
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email'
    },
    {
      title: 'Mobile',
      dataIndex: 'mobileNumber',
      key: 'mobileNumber'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status'
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150
    }
  ]
  
  const loadAgents = async () => {
    try {
      loading.value = true
      const response = await agentsApi.getAll()
      agents.value = response.data
    } catch (error) {
      console.error('Error loading agents:', error)
      message.error('Failed to load agents')
    } finally {
      loading.value = false
    }
  }
  
  const loadProperties = async () => {
    try {
      const response = await propertiesApi.getAll()
      properties.value = response.data
    } catch (error) {
      console.error('Error loading properties:', error)
      message.error('Failed to load properties')
    }
  }
  
  const showAddModal = () => {
    editingAgent.value = null
    Object.assign(formData, {
      firstName: '',
      lastName: '',
      email: '',
      mobileNumber: '',
      status: 'active',
      property_id: null
    })
    modalVisible.value = true
  }
  
  const editAgent = (agent) => {
    editingAgent.value = agent
    Object.assign(formData, {
      firstName: agent.firstName,
      lastName: agent.lastName,
      email: agent.email,
      mobileNumber: agent.mobileNumber,
      status: agent.status,
      property_id: agent.property_id
    })
    modalVisible.value = true
  }
  
  const handleSubmit = async () => {
    try {
      await formRef.value.validate()
      loading.value = true
      
      if (editingAgent.value) {
        await agentsApi.update(editingAgent.value.id, formData)
        message.success('Agent updated successfully')
      } else {
        await agentsApi.create(formData)
        message.success('Agent added successfully')
      }
      
      modalVisible.value = false
      await loadAgents() // Reload data from backend
    } catch (error) {
      console.error('Error saving agent:', error)
      message.error('Failed to save agent')
    } finally {
      loading.value = false
    }
  }
  
  const handleCancel = () => {
    modalVisible.value = false
  }
  
  const deleteAgent = async (id) => {
    try {
      loading.value = true
      await agentsApi.delete(id)
      message.success('Agent deleted successfully')
      await loadAgents() // Reload data from backend
    } catch (error) {
      console.error('Error deleting agent:', error)
      message.error('Failed to delete agent')
    } finally {
      loading.value = false
    }
  }
  
  onMounted(() => {
    loadAgents()
    loadProperties()
  })
  </script>
  