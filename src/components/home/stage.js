// Equations are placed on a 1270×715 design; this works out where that design sits inside the hero.
export const ART_W = 1270
export const ART_H = 715
export const NARROW = 900

// anchored to the bottom right and fitted to the height; squarer screens lose at most a sliver on the left
export const layout = (width, height) => {
    const narrow = width < NARROW
    const w = Math.min(height * ART_W / ART_H, width * 1.1)
    const h = w * ART_H / ART_W
    return {
        width,
        height,
        narrow,
        unit: Math.min(width / ART_W, height / ART_H),
        art: { width: w, height: h, left: width - w, top: height - h }
    }
}
