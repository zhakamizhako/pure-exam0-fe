<template>
  <div style="padding: 20px">
    <!-- Property Form -->
    <a-card title="Add Property" style="margin-bottom: 20px">
      <a-form layout="inline" @submit.prevent="addProperty">
        <a-form-item label="Name">
          <a-input v-model:value="propertyForm.name" placeholder="Property Name" />
        </a-form-item>
        <a-form-item label="Address">
          <a-input v-model:value="propertyForm.address" placeholder="Property Address" />
        </a-form-item>
        <a-form-item>
          <a-button type="primary" html-type="submit">Add Property</a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <!-- Agent Form -->
    <a-card title="Add Property Agent" style="margin-bottom: 20px">
      <a-form layout="inline" @submit.prevent="addAgent">
        <a-form-item label="First Name">
          <a-input v-model:value="agentForm.firstName" placeholder="First Name" />
        </a-form-item>
        <a-form-item label="Last Name">
          <a-input v-model:value="agentForm.lastName" placeholder="Last Name" />
        </a-form-item>
        <a-form-item label="Email">
          <a-input v-model:value="agentForm.email" placeholder="Email" />
        </a-form-item>
        <a-form-item label="Mobile Number">
          <a-input v-model:value="agentForm.mobileNumber" placeholder="Mobile Number" />
        </a-form-item>
        <a-form-item label="Property ID">
          <a-input-number v-model:value="agentForm.property_id" placeholder="Property ID" />
        </a-form-item>
        <a-form-item>
          <a-button type="primary" html-type="submit">Add Agent</a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <!-- Table -->
    <a-table
      :columns="columns"
      :data-source="data"
      :loading="loading"
      row-key="id"
      bordered
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getProperties, createProperty, createAgent } from './api';

const loading = ref(false);
const data = ref([]);

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id' },
  { title: 'Name', dataIndex: 'name', key: 'name' },
  { title: 'Address', dataIndex: 'address', key: 'address' }
];

const propertyForm = ref({ name: '', address: '' });
const agentForm = ref({
  firstName: '',
  lastName: '',
  email: '',
  mobileNumber: '',
  property_id: null
});

const fetchData = async () => {
  loading.value = true;
  try {
    data.value = await getProperties();
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const addProperty = async () => {
  try {
    await createProperty(propertyForm.value);
    propertyForm.value = { name: '', address: '' };
    fetchData();
  } catch (error) {
    console.error(error);
  }
};

const addAgent = async () => {
  try {
    await createAgent(agentForm.value);
    agentForm.value = { firstName: '', lastName: '', email: '', mobileNumber: '', property_id: null };
    fetchData();
  } catch (error) {
    console.error(error);
  }
};

onMounted(fetchData);
</script>
