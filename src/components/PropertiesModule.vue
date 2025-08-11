<template>
    <div>
      <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center">
        <h2>Properties Management</h2>
        <a-button type="primary" @click="showAddModal">
          <template #icon><PlusOutlined /></template>
          Add Property
        </a-button>
      </div>
  
      <!-- Properties Table -->
      <a-table 
        :columns="columns" 
        :data-source="properties" 
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'actions'">
            <a-space>
              <a-button size="small" @click="editProperty(record)">Edit</a-button>
              <a-popconfirm
                title="Are you sure you want to delete this property?"
                @confirm="deleteProperty(record.id)"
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
        :title="editingProperty ? 'Edit Property' : 'Add Property'"
        @ok="handleSubmit"
        @cancel="handleCancel"
      >
        <a-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          layout="vertical"
        >
          <a-form-item label="Property Name" name="name">
            <a-input v-model:value="formData.name" placeholder="Enter property name" />
          </a-form-item>
          <a-form-item label="Address" name="address">
            <a-textarea v-model:value="formData.address" placeholder="Enter property address" :rows="3" />
          </a-form-item>
        </a-form>
      </a-modal>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, onMounted } from 'vue'
  import { message } from 'ant-design-vue'
  import { PlusOutlined } from '@ant-design/icons-vue'
  import { propertiesApi } from '../api'
  
  const loading = ref(false)
  const modalVisible = ref(false)
  const editingProperty = ref(null)
  const formRef = ref()
  
  const properties = ref([])
  
  const formData = reactive({
    name: '',
    address: ''
  })
  
  const rules = {
    name: [{ required: true, message: 'Please enter property name' }],
    address: [{ required: true, message: 'Please enter property address' }]
  }
  
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: 'Property Name',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address'
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150
    }
  ]
  
  const loadProperties = async () => {
    try {
      loading.value = true
      const response = await propertiesApi.getAll()
      properties.value = response.data
    } catch (error) {
      console.error('Error loading properties:', error)
      message.error('Failed to load properties')
    } finally {
      loading.value = false
    }
  }
  
  const showAddModal = () => {
    editingProperty.value = null
    formData.name = ''
    formData.address = ''
    modalVisible.value = true
  }
  
  const editProperty = (property) => {
    editingProperty.value = property
    formData.name = property.name
    formData.address = property.address
    modalVisible.value = true
  }
  
  const handleSubmit = async () => {
    try {
      await formRef.value.validate()
      loading.value = true
      
      if (editingProperty.value) {
        // Update existing property via API
        await propertiesApi.update(editingProperty.value.id, {
          name: formData.name,
          address: formData.address
        })
        message.success('Property updated successfully')
      } else {
        // Add new property via API
        await propertiesApi.create({
          name: formData.name,
          address: formData.address
        })
        message.success('Property added successfully')
      }
      
      modalVisible.value = false
      await loadProperties() // Reload data from backend
    } catch (error) {
      console.error('Error saving property:', error)
      message.error('Failed to save property')
    } finally {
      loading.value = false
    }
  }
  
  const handleCancel = () => {
    modalVisible.value = false
  }
  
  const deleteProperty = async (id) => {
    try {
      loading.value = true
      await propertiesApi.delete(id)
      message.success('Property deleted successfully')
      await loadProperties() // Reload data from backend
    } catch (error) {
      console.error('Error deleting property:', error)
      message.error('Failed to delete property')
    } finally {
      loading.value = false
    }
  }
  
  onMounted(() => {
    loadProperties()
  })
  </script>
  