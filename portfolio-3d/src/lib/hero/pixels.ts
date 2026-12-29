/** The lightness of an image at `width` x `height`, 0..1 per pixel, row by row. */
export async function lightness(src: string, width: number, height: number) {
  const image = new Image()
  image.src = src
  await image.decode()

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const g = canvas.getContext('2d', { willReadFrequently: true })
  if (!g) throw new Error('No 2D canvas')
  g.drawImage(image, 0, 0, width, height)
  const { data } = g.getImageData(0, 0, width, height)

  return Float32Array.from({ length: width * height }, (_, i) => data[i * 4] / 255)
}
