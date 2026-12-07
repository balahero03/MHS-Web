import { useEffect } from 'react'

// the MHS intro plays once per browser session, on whichever page the visitor lands first
export const INTRO_MS = 3600
const SEEN_KEY = 'mhs-intro-seen'

export const introSeen = () => {
    try {
        return sessionStorage.getItem(SEEN_KEY) === '1'
    } catch {
        return false
    }
}

export const markIntroSeen = () => {
    try {
        sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
        // storage unavailable: the intro simply plays again
    }
}

// keeps the page locked (no scroll, header hidden) while the intro runs, then calls onDone
export const useIntroLock = (loading, onDone) => {
    useEffect(() => {
        if (!loading) return
        document.body.classList.add('mh-loading')
        window.scrollTo(0, 0)
        const timer = window.setTimeout(onDone, INTRO_MS)
        return () => {
            window.clearTimeout(timer)
            document.body.classList.remove('mh-loading')
        }
    }, [loading, onDone])

    useEffect(() => {
        if (!loading) markIntroSeen()
    }, [loading])
}
