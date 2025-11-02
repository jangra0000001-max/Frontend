"use client"

import { useState, useEffect } from "react"

interface ScheduleTime {
  label: string
  time: string
}

interface Schedule {
  id?: string
  _id?: string
  name: string
  whatsapp: string
  times: ScheduleTime[]
  rate: string[]
}

export default function AdminSchedules() {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null)
  const [formData, setFormData] = useState<Schedule>({
    id: "",
    name: "",
    whatsapp: "",
    times: [{ label: "", time: "" }],
    rate: ["", ""],
  })

  // Fetch schedules from API on component mount
  useEffect(() => {
    fetchSchedules()
  }, [])

  const fetchSchedules = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/schedule-cards')
      const result = await response.json()
      if (result.success) {
        // Convert database format to component format
        const formattedSchedules = result.data.map((card: any) => ({
          _id: card._id,
          id: card._id?.toString() || card.id,
          name: card.name,
          whatsapp: card.whatsapp,
          times: card.times || [],
          rate: card.rate || ["जोडी रे 10---960", "ओपन रे 100---960"],
        }))
        setSchedules(formattedSchedules)
      }
    } catch (error) {
      console.error('Error fetching schedules:', error)
      alert('Failed to fetch schedules')
    } finally {
      setLoading(false)
    }
  }

  const handleAddNew = () => {
    setEditingSchedule(null)
    setFormData({
      id: "",
      name: "",
      whatsapp: "",
      times: [{ label: "", time: "" }],
      rate: ["", ""],
    })
    setIsModalOpen(true)
  }

  const handleEdit = (schedule: Schedule) => {
    setEditingSchedule(schedule)
    setFormData({ 
      ...schedule,
      id: schedule._id?.toString() || schedule.id || ""
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this schedule?")) {
      try {
        const response = await fetch(`/api/schedule-cards/${id}`, {
          method: 'DELETE'
        })
        const result = await response.json()
        if (result.success) {
          alert("🗑️ Schedule deleted successfully!")
          fetchSchedules() // Refresh list
        } else {
          alert(`❌ Error: ${result.error}`)
        }
      } catch (error) {
        console.error('Error deleting schedule:', error)
        alert('❌ Failed to delete schedule')
      }
    }
  }

  const handleSave = async () => {
    if (!formData.name || !formData.whatsapp || !formData.times || formData.times.length === 0) {
      alert("Please fill in required fields (Name, WhatsApp, and at least one time slot)")
      return
    }

    try {
      const payload = {
        name: formData.name,
        whatsapp: formData.whatsapp,
        times: formData.times,
        rate: formData.rate || ["जोडी रे 10---960", "ओपन रे 100---960"]
      }

      if (editingSchedule && editingSchedule._id) {
        // Update existing
        const response = await fetch(`/api/schedule-cards/${editingSchedule._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        const result = await response.json()
        if (result.success) {
          alert("✅ Schedule updated successfully!")
          setIsModalOpen(false)
          fetchSchedules() // Refresh list
        } else {
          alert(`❌ Error: ${result.error}`)
        }
      } else {
        // Create new
        const response = await fetch('/api/schedule-cards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        const result = await response.json()
        if (result.success) {
          alert("✅ Schedule created successfully!")
          setIsModalOpen(false)
          fetchSchedules() // Refresh list
        } else {
          alert(`❌ Error: ${result.error}`)
        }
      }
    } catch (error) {
      console.error('Error saving schedule:', error)
      alert('❌ Failed to save schedule')
    }
  }

  const handleTimeChange = (index: number, field: keyof ScheduleTime, value: string) => {
    const newTimes = [...formData.times]
    newTimes[index] = { ...newTimes[index], [field]: value }
    setFormData({ ...formData, times: newTimes })
  }

  const addTimeSlot = () => {
    setFormData({
      ...formData,
      times: [...formData.times, { label: "", time: "" }]
    })
  }

  const removeTimeSlot = (index: number) => {
    if (formData.times.length > 1) {
      const newTimes = formData.times.filter((_, i) => i !== index)
      setFormData({ ...formData, times: newTimes })
    }
  }

  const handleRateChange = (index: number, value: string) => {
    const newRates = [...formData.rate]
    newRates[index] = value
    setFormData({ ...formData, rate: newRates })
  }

  const openWhatsApp = (whatsapp: string) => {
    window.open(`https://wa.me/${whatsapp}`, '_blank')
  }

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#000", marginBottom: "8px" }}>
          📅 Schedule Management
        </h1>
        <p style={{ color: "#6b7280", fontSize: "16px" }}>
          Manage schedule data and WhatsApp links for your Satta King platform.
        </p>
      </div>

      {/* Add New Button */}
      <div style={{ marginBottom: "24px" }}>
        <button
          onClick={handleAddNew}
          style={{
            backgroundColor: "#10b981",
            color: "#fff",
            padding: "12px 24px",
            borderRadius: "8px",
            border: "none",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          ➕ Add New Schedule
        </button>
      </div>

      {/* Schedules List */}
      {loading ? (
        <div style={{ padding: "24px", textAlign: "center" }}>
          <div style={{ fontSize: "16px", fontWeight: "bold" }}>Loading schedules...</div>
        </div>
      ) : schedules.length === 0 ? (
        <div style={{ padding: "24px", textAlign: "center" }}>
          <div style={{ fontSize: "16px", fontWeight: "bold", color: "#6b7280" }}>No schedules found. Add your first schedule!</div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          {schedules.map((schedule) => {
            const scheduleId = schedule._id?.toString() || schedule.id || ""
            return (
          <div
            key={scheduleId}
            style={{
              backgroundColor: "#fff",
              padding: "24px",
              borderRadius: "12px",
              border: "2px solid #e5e7eb",
              boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <div>
                <h3 style={{ fontSize: "20px", fontWeight: "bold", color: "#000", margin: "0 0 8px 0" }}>
                  {schedule.name}
                </h3>
                <p style={{ color: "#6b7280", margin: "0 0 8px 0" }}>
                  WhatsApp: {schedule.whatsapp}
                </p>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  onClick={() => openWhatsApp(schedule.whatsapp)}
                  style={{
                    backgroundColor: "#25d366",
                    color: "#fff",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    fontSize: "14px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  📱 WhatsApp
                </button>
                <button
                  onClick={() => handleEdit(schedule)}
                  style={{
                    backgroundColor: "#3b82f6",
                    color: "#fff",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(scheduleId)}
                  style={{
                    backgroundColor: "#ef4444",
                    color: "#fff",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>

            {/* Times List */}
            <div style={{ marginBottom: "16px" }}>
              <h4 style={{ fontSize: "16px", fontWeight: "bold", color: "#000", margin: "0 0 8px 0" }}>
                Schedule Times:
              </h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "8px" }}>
                {schedule.times.map((time, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: "#f8fafc",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "1px solid #e5e7eb",
                    }}
                  >
                    <div style={{ fontWeight: "500", color: "#000" }}>{time.label}</div>
                    <div style={{ color: "#6b7280", fontSize: "14px" }}>{time.time}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rates */}
            <div>
              <h4 style={{ fontSize: "16px", fontWeight: "bold", color: "#000", margin: "0 0 8px 0" }}>
                Rates:
              </h4>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {schedule.rate.map((rate, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: "#fef3c7",
                      padding: "6px 12px",
                      borderRadius: "6px",
                      border: "1px solid #f59e0b",
                      fontSize: "14px",
                      color: "#92400e",
                    }}
                  >
                    {rate}
                  </div>
                ))}
              </div>
            </div>
          </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "32px",
              borderRadius: "12px",
              width: "90%",
              maxWidth: "600px",
              maxHeight: "80vh",
              overflowY: "auto",
            }}
          >
            <h2 style={{ fontSize: "24px", fontWeight: "bold", color: "#000", marginBottom: "24px" }}>
              {editingSchedule ? "Edit Schedule" : "Add New Schedule"}
            </h2>

            <div style={{ display: "grid", gap: "16px" }}>
              {/* Name */}
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#000" }}>
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "2px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "16px",
                  }}
                  placeholder="Enter schedule name"
                />
              </div>

              {/* WhatsApp */}
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#000" }}>
                  WhatsApp Number *
                </label>
                <input
                  type="text"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "2px solid #e5e7eb",
                    borderRadius: "8px",
                    fontSize: "16px",
                  }}
                  placeholder="Enter WhatsApp number (e.g., 919999999991)"
                />
              </div>

              {/* Times */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <label style={{ fontWeight: "500", color: "#000" }}>Schedule Times</label>
                  <button
                    onClick={addTimeSlot}
                    style={{
                      backgroundColor: "#3b82f6",
                      color: "#fff",
                      padding: "6px 12px",
                      borderRadius: "6px",
                      border: "none",
                      fontSize: "14px",
                      cursor: "pointer",
                    }}
                  >
                    ➕ Add Time
                  </button>
                </div>
                {formData.times.map((time, index) => (
                  <div key={index} style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                    <input
                      type="text"
                      value={time.label}
                      onChange={(e) => handleTimeChange(index, "label", e.target.value)}
                      style={{
                        flex: 1,
                        padding: "8px",
                        border: "2px solid #e5e7eb",
                        borderRadius: "6px",
                        fontSize: "14px",
                      }}
                      placeholder="Game name (e.g., बटला बाजार)"
                    />
                    <input
                      type="text"
                      value={time.time}
                      onChange={(e) => handleTimeChange(index, "time", e.target.value)}
                      style={{
                        flex: 1,
                        padding: "8px",
                        border: "2px solid #e5e7eb",
                        borderRadius: "6px",
                        fontSize: "14px",
                      }}
                      placeholder="Time (e.g., 1:20 PM)"
                    />
                    {formData.times.length > 1 && (
                      <button
                        onClick={() => removeTimeSlot(index)}
                        style={{
                          backgroundColor: "#ef4444",
                          color: "#fff",
                          padding: "8px",
                          borderRadius: "6px",
                          border: "none",
                          cursor: "pointer",
                        }}
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Rates */}
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#000" }}>
                  Rates
                </label>
                {formData.rate.map((rate, index) => (
                  <input
                    key={index}
                    type="text"
                    value={rate}
                    onChange={(e) => handleRateChange(index, e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px",
                      border: "2px solid #e5e7eb",
                      borderRadius: "8px",
                      fontSize: "16px",
                      marginBottom: "8px",
                    }}
                    placeholder={`Rate ${index + 1} (e.g., जोडी रे 10---960)`}
                  />
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "24px" }}>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{
                  backgroundColor: "#6b7280",
                  color: "#fff",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "none",
                  fontSize: "16px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                style={{
                  backgroundColor: "#10b981",
                  color: "#fff",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "none",
                  fontSize: "16px",
                  cursor: "pointer",
                }}
              >
                {editingSchedule ? "Update" : "Add"} Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
