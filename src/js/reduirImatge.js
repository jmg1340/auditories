// Redueix una imatge (File/Blob) perque el costat mes llarg sigui com a molt `costatMax` px
// i la converteix a JPEG. Una foto de mobil de 4-10 MB queda en uns 200-500 KB.
// Retorna una promesa amb el Blob JPEG.
export function reduirImatge (fitxer, costatMax, qualitat) {
	costatMax = costatMax || 1600
	qualitat = qualitat || 0.8

	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(fitxer)
		const img = new Image()

		img.onload = () => {
			const amplada = img.naturalWidth
			const alcada = img.naturalHeight
			const factor = Math.min(1, costatMax / Math.max(amplada, alcada))
			const canvas = document.createElement('canvas')
			canvas.width = Math.round(amplada * factor)
			canvas.height = Math.round(alcada * factor)
			// Els navegadors actuals ja apliquen l'orientacio EXIF en dibuixar la imatge
			canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
			URL.revokeObjectURL(url)
			canvas.toBlob((blob) => {
				if (blob) resolve(blob)
				else reject(new Error("No s'ha pogut convertir la imatge"))
			}, 'image/jpeg', qualitat)
		}

		img.onerror = () => {
			URL.revokeObjectURL(url)
			reject(new Error("No s'ha pogut llegir la imatge (format no compatible?)"))
		}

		img.src = url
	})
}
