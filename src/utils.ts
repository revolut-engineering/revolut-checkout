const pendingScripts: {
  [url: string]: Promise<void> | undefined
} = {}

type ScriptParams = {
  src: string
  id: string
  name: string
}

export function loadScript({ src, id, name }: ScriptParams) {
  if (pendingScripts[src]) {
    return pendingScripts[src]
  }

  const script = document.createElement('script')

  script.id = id
  script.src = src
  script.async = true

  const promise = new Promise<void>((resolve, reject) => {
    let settled = false

    function cleanup() {
      // The host may already have detached or moved this script.
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }

    function handleError(reason: string) {
      if (settled) return
      settled = true
      cleanup()
      delete pendingScripts[src]

      reject(new Error(`'${name}' failed to load: ${reason}`))
    }

    function handleLoad() {
      if (settled) return
      settled = true
      cleanup()
      resolve()
    }

    script.onload = handleLoad
    script.onerror = () => handleError('Network error encountered')
  })

  document.head.appendChild(script)
  pendingScripts[src] = promise

  return promise
}

export function getVersionedUrl(url: string, version: string): string {
  const queryParams = version ? new URLSearchParams({ version }).toString() : ''
  return `${url}${queryParams ? `?${queryParams}` : ''}`
}
