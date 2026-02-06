import { api, BASE_API_URL } from '../services/api'

export default function ReceiptUpload({ transactionId }) {

  const upload = async e => {
    const file = e.target.files[0]
    const formData = new FormData()
    formData.append('file', file)

    await api.post(
      `/transactions/${transactionId}/upload-receipt`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
  }
  
  const preview = () => {
  window.open(
    `${BASE_API_URL}/transactions/${transactionId}/receipt`,
    '_blank'
  )
}


  return (
    <div>
      <input type="file" onChange={upload} />
      <button onClick={preview}>Preview Receipt</button>
    </div>
  )
}
