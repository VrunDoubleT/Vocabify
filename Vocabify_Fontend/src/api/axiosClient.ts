import axios from 'axios'

const axiosClient = axios.create({
    baseURL: 'http://localhost:3000/api/v1',
    timeout: 10000, // 10 giây
    headers: {
        'Content-Type': 'application/json'
    }
})

export default axiosClient
