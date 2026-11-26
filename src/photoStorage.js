const DB_NAME = 'TravelDiaryDB'
const STORE_NAME = 'photos'

function openPhotoDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)

    request.onupgradeneeded = () => {
      const db = request.result

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }

    request.onsuccess = () => {
      resolve(request.result)
    }

    request.onerror = () => {
      reject(request.error)
    }
  })
}

// Save a photo
export async function savePhoto(id, photo) {
  const db = await openPhotoDB()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_NAME,
      'readwrite'
    )

    transaction.objectStore(STORE_NAME).put(photo, id)

    transaction.oncomplete = () => {
      db.close()
      resolve()
    }

    transaction.onabort = () => {
      db.close()
      reject(transaction.error)
    }
  })
}

// Read a saved photo
export async function getPhoto(id) {
  const db = await openPhotoDB()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_NAME,
      'readonly'
    )

    const request = transaction
      .objectStore(STORE_NAME)
      .get(id)

    transaction.oncomplete = () => {
      db.close()
      resolve(request.result || null)
    }

    transaction.onabort = () => {
      db.close()
      reject(transaction.error)
    }
  })
}

// Delete a photo
export async function deletePhoto(id) {
  const db = await openPhotoDB()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      STORE_NAME,
      'readwrite'
    )

    transaction.objectStore(STORE_NAME).delete(id)

    transaction.oncomplete = () => {
      db.close()
      resolve()
    }

    transaction.onabort = () => {
      db.close()
      reject(transaction.error)
    }
  })
}