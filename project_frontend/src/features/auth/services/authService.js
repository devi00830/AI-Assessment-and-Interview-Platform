import api from '../../../services/api'

export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', {
    email,
    password,
  })

  return response.data
}

export const signupUser = async (fullName, email, phone, password, resume) => {
  const formData = new FormData()

  formData.append('full_name', fullName)
  formData.append('email', email)
  formData.append('phone', phone)
  formData.append('password', password)
  formData.append('resume', resume)

  const response = await api.post('/auth/signup', formData)

  return response.data
}

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me')
  return response.data
}

export const updateProfile = async (fullName, phone, resume) => {
  const formData = new FormData();

  formData.append("full_name", fullName);
  formData.append("phone", phone);

  if (resume) {
    formData.append("resume", resume);
  }

  const response = await api.put("/auth/profile", formData);

  return response.data;
};

export const getResume = async () => {
  const response = await api.get("/auth/resume");

  return response.data;
};