// All art coordinates are measured on the 1270×715 design.
export const ART_W = 1270
export const ART_H = 715
export const NARROW = 900

// where the artwork sits inside a hero of the given size
export const layout = (width, height) => {
    const narrow = width < NARROW
    const w = narrow ? width * 2.1 : Math.max(width, height * ART_W / ART_H)
    const h = w * ART_H / ART_W
    return {
        width,
        height,
        narrow,
        unit: Math.min(width / ART_W, height / ART_H),
        art: {
            width: w,
            height: h,
            left: narrow ? width / 2 - w * 0.665 : (width - w) * 0.9,
            top: narrow ? height - h : (height - h) / 2
        }
    }
}

// clickable parts of the artwork: box = [x, y, w, h] on the design
export const spots = {
    pi: { box: [962, 104, 150, 160], label: 'Pi: show explanation' },
    portal: { box: [780, 200, 156, 285], label: 'Step through the portal to the society page' }
}
