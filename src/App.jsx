import { useState, useEffect } from 'react'
import Camera from './Camera'
import { savePhoto, getPhoto, deletePhoto } from './photoStorage'
import './App.css'

function App() {

  // Load saved travel entries
  const [entries, setEntries] = useState(() => {
    try {
      const savedEntries = localStorage.getItem('travelEntries')
      return savedEntries ? JSON.parse(savedEntries) : []
    } catch {
      return []
    }
  })

  // Form states
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [date, setDate] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)

  // Search and filter states
  const [search, setSearch] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [filterDate, setFilterDate] = useState('')

  // GPS states
  const [gpsStatus, setGpsStatus] = useState('')
  const [isLocating, setIsLocating] = useState(false)

  // Photo states
  const [photo, setPhoto] = useState(null)
  const [photos, setPhotos] = useState({})
  const [cameraKey, setCameraKey] = useState(0)

  // Application status
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')

  const isBusy = isSaving || isLocating

  // Load saved photos from IndexedDB
  useEffect(() => {
    let active = true

    async function loadPhotos() {
      try {
        const savedEntries = JSON.parse(
          localStorage.getItem('travelEntries') || '[]'
        )

        const loadedPhotos = {}

        for (const entry of savedEntries) {
          if (entry.hasPhoto) {
            const savedPhoto = await getPhoto(entry.id)

            if (savedPhoto) {
              loadedPhotos[entry.id] = savedPhoto
            }
          }
        }

        if (active) {
          setPhotos(previous => ({
            ...loadedPhotos,
            ...previous
          }))
        }

      } catch {
        if (active) {
          setMessage('Unable to load saved photos.')
        }
      }
    }

    loadPhotos()

    return () => {
      active = false
    }
  }, [])

  // Clear the form
  function resetForm() {
    setTitle('')
    setLocation('')
    setDate('')
    setDescription('')
    setEditingId(null)
    setPhoto(null)
    setGpsStatus('')
    setCameraKey(previous => previous + 1)
  }

  // Clear search and filters
  function clearFilters() {
    setSearch('')
    setSortOrder('newest')
    setFilterDate('')
  }

  // GPS location
  function getCurrentLocation() {

    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported.')
      return
    }

    setIsLocating(true)
    setGpsStatus('Getting your location...')

    navigator.geolocation.getCurrentPosition(

      position => {
        const latitude =
          position.coords.latitude.toFixed(6)

        const longitude =
          position.coords.longitude.toFixed(6)

        setLocation(`${latitude}, ${longitude}`)
        setGpsStatus('Location successfully obtained!')
        setIsLocating(false)
      },

      error => {
        setGpsStatus(
          'Unable to get location: ' + error.message
        )

        setIsLocating(false)
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    )
  }

  // Save or update a travel entry
  async function saveEntry(event) {

    event.preventDefault()

    if (isBusy) return

    if (
      !title.trim() ||
      !location.trim() ||
      !date ||
      !description.trim()
    ) {
      setMessage('Please complete all required fields.')
      return
    }

    setIsSaving(true)
    setMessage('')

    const id = editingId !== null
      ? editingId
      : Date.now()

    const newEntry = {
      id: id,
      title: title.trim(),
      location: location.trim(),
      date: date,
      description: description.trim(),
      hasPhoto: Boolean(photo)
    }

    const updatedEntries = editingId !== null
      ? entries.map(entry =>
          entry.id === editingId ? newEntry : entry
        )
      : [newEntry, ...entries]

    let previousPhoto = null
    let photoChanged = false

    try {

      previousPhoto = await getPhoto(id)

      // Save or remove photo in IndexedDB
      if (photo) {
        await savePhoto(id, photo)
        photoChanged = true
      } else if (previousPhoto) {
        await deletePhoto(id)
        photoChanged = true
      }

      // Save diary information
      localStorage.setItem(
        'travelEntries',
        JSON.stringify(updatedEntries)
      )

      setEntries(updatedEntries)

      // Update displayed photos
      setPhotos(previous => {
        const updatedPhotos = { ...previous }

        if (photo) {
          updatedPhotos[id] = photo
        } else {
          delete updatedPhotos[id]
        }

        return updatedPhotos
      })

      setMessage(
        editingId !== null
          ? 'Travel entry updated successfully!'
          : 'Travel entry saved successfully!'
      )

      resetForm()
      clearFilters()

    } catch (error) {

      // Attempt to restore the previous photo
      if (photoChanged) {
        try {
          if (previousPhoto) {
            await savePhoto(id, previousPhoto)
          } else {
            await deletePhoto(id)
          }
        } catch {
          console.error('Unable to restore photo.')
        }
      }

      setMessage('Unable to save entry: ' + error.message)

    } finally {
      setIsSaving(false)
    }
  }

  // Edit an existing travel entry
  async function editEntry(entry) {

    if (isBusy) return

    setIsSaving(true)
    setMessage('')

    try {

      const savedPhoto = entry.hasPhoto
        ? await getPhoto(entry.id)
        : null

      if (entry.hasPhoto && !savedPhoto) {
        throw new Error('The saved photo could not be loaded.')
      }

      setTitle(entry.title)
      setLocation(entry.location)
      setDate(entry.date)
      setDescription(entry.description)
      setEditingId(entry.id)
      setPhoto(savedPhoto)
      setGpsStatus('')
      setCameraKey(previous => previous + 1)

      document
        .getElementById('entry-form')
        .scrollIntoView({
          behavior: 'smooth'
        })

    } catch (error) {
      setMessage('Unable to edit entry: ' + error.message)

    } finally {
      setIsSaving(false)
    }
  }

  // Delete a travel entry
  async function deleteEntry(id) {

    if (isBusy) return

    if (!window.confirm('Delete this travel entry?')) {
      return
    }

    setIsSaving(true)
    setMessage('')

    let previousPhoto = null
    let photoDeleted = false

    try {

      previousPhoto = await getPhoto(id)

      await deletePhoto(id)
      photoDeleted = true

      const updatedEntries = entries.filter(
        entry => entry.id !== id
      )

      localStorage.setItem(
        'travelEntries',
        JSON.stringify(updatedEntries)
      )

      setEntries(updatedEntries)

      setPhotos(previous => {
        const updatedPhotos = { ...previous }
        delete updatedPhotos[id]
        return updatedPhotos
      })

      if (editingId === id) {
        resetForm()
      }

      setMessage('Travel entry deleted successfully!')

    } catch (error) {

      if (photoDeleted && previousPhoto) {
        try {
          await savePhoto(id, previousPhoto)
        } catch {
          console.error('Unable to restore photo.')
        }
      }

      setMessage('Unable to delete entry: ' + error.message)

    } finally {
      setIsSaving(false)
    }
  }

  // Search, filter and sort travel entries
  const filteredEntries = entries

    .filter(entry => {

      const keyword = search.trim().toLowerCase()

      const matchesSearch =
        entry.title.toLowerCase().includes(keyword) ||
        entry.location.toLowerCase().includes(keyword)

      const matchesDate =
        filterDate === '' ||
        entry.date === filterDate

      return matchesSearch && matchesDate

    })

    .sort((a, b) => {

      if (sortOrder === 'newest') {
        return b.date.localeCompare(a.date)
      }

      return a.date.localeCompare(b.date)
    })

  return (

    <div className="app">

      <header className="header">

        <h1>Travel Diary</h1>

        <p>
          Capture your journey and save your memories.
        </p>

      </header>

      <main className="container">

        {/* Travel statistics */}

        <section className="card">

          <h2>Your Journey</h2>

          <p className="total-count">
            Total travel entries: {entries.length}
          </p>

          <p className="total-count">
            Entries with photos: {
              entries.filter(entry => entry.hasPhoto).length
            }
          </p>

        </section>

        {/* Application message */}

        {message && (
          <section className="card" role="status">
            <p className="gps-status">
              {message}
            </p>
          </section>
        )}

        {/* Travel entry form */}

        <section className="card" id="entry-form">

          <h2>
            {editingId !== null
              ? 'Edit Travel Entry'
              : 'New Travel Entry'}
          </h2>

          <form onSubmit={saveEntry}>

            <label htmlFor="title">
              Trip Title
            </label>

            <input
              id="title"
              type="text"
              placeholder="e.g. Edinburgh Trip"
              value={title}
              onChange={event =>
                setTitle(event.target.value)
              }
              disabled={isSaving}
              required
            />

            <label htmlFor="location">
              Location
            </label>

            <input
              id="location"
              type="text"
              placeholder="e.g. Edinburgh, Scotland"
              value={location}
              onChange={event => {
                setLocation(event.target.value)
                setGpsStatus('')
              }}
              disabled={isBusy}
              required
            />

            {/* GPS button */}

            <button
              type="button"
              className="gps-button"
              onClick={getCurrentLocation}
              disabled={isBusy}
            >
              {isLocating
                ? 'Getting Location...'
                : '📍 Use My Current Location'}
            </button>

            {gpsStatus && (
              <p className="gps-status" role="status">
                {gpsStatus}
              </p>
            )}

            <label htmlFor="date">
              Travel Date
            </label>

            <input
              id="date"
              type="date"
              value={date}
              onChange={event =>
                setDate(event.target.value)
              }
              disabled={isSaving}
              required
            />

            <label htmlFor="description">
              Your Memories
            </label>

            <textarea
              id="description"
              placeholder="Write about your travel experience..."
              value={description}
              onChange={event =>
                setDescription(event.target.value)
              }
              disabled={isSaving}
              required
            />

            {/* Camera and photo component */}

            <fieldset
              disabled={isSaving}
              style={{
                border: 0,
                padding: 0,
                margin: 0,
                minWidth: 0
              }}
            >

              <Camera
                key={cameraKey}
                photo={photo}
                onPhotoChange={setPhoto}
              />

            </fieldset>

            {/* Save button */}

            <button
              type="submit"
              className="save-button"
              disabled={isBusy}
            >
              {isSaving
                ? 'Please wait...'
                : editingId !== null
                  ? 'Update Entry'
                  : 'Save Entry'}
            </button>

            {editingId !== null && (

              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
                disabled={isBusy}
              >
                Cancel Edit
              </button>

            )}

          </form>

        </section>

        {/* Travel memories */}

        <section className="card">

          <h2>My Travel Memories</h2>

          {/* Search and filter panel */}

          <div className="filter-panel">

            <label htmlFor="search">
              Search Memories
            </label>

            <input
              id="search"
              className="search-input"
              type="search"
              placeholder="Search by title or location..."
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
            />

            <div className="filter-row">

              <div className="filter-group">

                <label htmlFor="sort">
                  Sort by Date
                </label>

                <select
                  id="sort"
                  value={sortOrder}
                  onChange={event =>
                    setSortOrder(event.target.value)
                  }
                >

                  <option value="newest">
                    Newest First
                  </option>

                  <option value="oldest">
                    Oldest First
                  </option>

                </select>

              </div>

              <div className="filter-group">

                <label htmlFor="filter-date">
                  Filter by Date
                </label>

                <input
                  id="filter-date"
                  type="date"
                  value={filterDate}
                  onChange={event =>
                    setFilterDate(event.target.value)
                  }
                />

              </div>

            </div>

            <button
              type="button"
              className="clear-button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>

          </div>

          <p className="result-count">

            Showing {filteredEntries.length} of{' '}
            {entries.length} entries

          </p>

          {/* Display travel entries */}

          {filteredEntries.length === 0 ? (

            <p className="empty-message">

              {entries.length === 0
                ? 'No travel memories yet. Add your first entry!'
                : 'No matching travel entries found.'}

            </p>

          ) : (

            filteredEntries.map(entry => (

              <article
                className="travel-entry"
                key={entry.id}
              >

                <h3>{entry.title}</h3>

                <p>
                  <strong>Location:</strong>{' '}
                  {entry.location}
                </p>

                <p>
                  <strong>Date:</strong>{' '}
                  {entry.date}
                </p>

                <p className="description">
                  {entry.description}
                </p>

                {/* Display saved photo */}

                {photos[entry.id] && (

                  <img
                    className="entry-photo"
                    src={photos[entry.id]}
                    alt={`Travel memory from ${entry.title}`}
                    loading="lazy"
                  />

                )}

                <div className="entry-actions">

                  <button
                    className="edit-button"
                    onClick={() => editEntry(entry)}
                    disabled={isBusy}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => deleteEntry(entry.id)}
                    disabled={isBusy}
                  >
                    Delete
                  </button>

                </div>

              </article>

            ))

          )}

        </section>

      </main>

      <footer className="footer">

        Travel Diary | COMP10013 Coursework 1

      </footer>

    </div>

  )
}

export default App