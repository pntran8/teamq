import {
    OverlayView
} from '@react-google-maps/api';

// creates RotatedOverlay class INSIDE of the component so google is loaded
export function createRotatedOverlayClass(): any {
    return class RotatedOverlay extends google.maps.OverlayView {
    private bounds: google.maps.LatLngBounds;
    private imageSrc: string;
    private rotation: number;
    private div: HTMLDivElement | null;
    private map: google.maps.Map;
    private listener: google.maps.MapsEventListener | null = null;
    private img: HTMLImageElement | null = null;
    private rotationWrapper: HTMLDivElement | null = null;
    private bufferWrapper: HTMLDivElement | null = null;

    constructor(bounds: google.maps.LatLngBounds, imageSrc: string, rotation: number, map: google.maps.Map) {
        super();
        this.bounds = bounds;
        this.imageSrc = imageSrc;
        this.rotation = rotation;
        this.div = null;
        this.map = map;
    }
        /*draw(): void {
                const overlayProjection = this.getProjection();
                const sw = overlayProjection.fromLatLngToDivPixel(this.bounds.getSouthWest()) as google.maps.Point;
                const ne = overlayProjection.fromLatLngToDivPixel(this.bounds.getNorthEast()) as google.maps.Point;

                if (this.div) {
                    const width = Math.abs(ne.x - sw.x);
                    const height = Math.abs(sw.y - ne.y);

                    this.div.style.left = `${sw.x}px`;
                    this.div.style.top = `${ne.y}px`;
                    this.div.style.width = `${width}px`;
                    this.div.style.height = `${height}px`;


                    if (this.rotationWrapper) {
                        this.rotationWrapper.style.width = `${width}px`;
                        this.rotationWrapper.style.height = `${height}px`;
                    }
                }
                const mapHeading = this.map.getHeading() || 0;
                this.rotationWrapper.style.transform = `rotate(${this.rotation - mapHeading}deg)`;
            }*/

        onAdd() {
            // Create anchor element at center point (zero-sized)
            const anchorDiv = document.createElement("div");
            anchorDiv.style.position = "absolute";
            anchorDiv.style.width = "0";
            anchorDiv.style.height = "0";

            // Create container for the image with proper dimensions
            const imageContainer = document.createElement("div");
            imageContainer.style.position = "absolute";
            imageContainer.style.overflow = "hidden";
            imageContainer.style.transformOrigin = "center center";

            // Create actual image element
            const img = document.createElement("img");
            img.src = this.imageSrc;
            img.style.width = "100%";
            img.style.height = "100%";
            img.style.display = "block";
            img.style.position = "absolute";
            img.style.pointerEvents = "none";

            // Add elements to DOM
            imageContainer.appendChild(img);
            anchorDiv.appendChild(imageContainer);

            // Save references
            this.div = anchorDiv;
            this.rotationWrapper = imageContainer;
            this.img = img;

            // Add to map
            const panes = this.getPanes();
            if (panes) {
                panes.overlayLayer.appendChild(anchorDiv);
            }

            // Add listener for map heading changes
            this.listener = google.maps.event.addListener(this.map, 'heading_changed', () => {
                this.draw();
            });
        }

        draw(): void {
            const overlayProjection = this.getProjection();
            if (!overlayProjection || !this.div || !this.rotationWrapper) return;

            // Get bounds corners in pixel coordinates
            const sw = overlayProjection.fromLatLngToDivPixel(this.bounds.getSouthWest());
            const ne = overlayProjection.fromLatLngToDivPixel(this.bounds.getNorthEast());

            if (!sw || !ne) return;

            // Calculate dimensions and position
            const width = Math.abs(ne.x - sw.x);
            const height = Math.abs(sw.y - ne.y);
            const left = Math.min(sw.x, ne.x);
            const top = Math.min(sw.y, ne.y);

            // Calculate center point
            const centerX = left + width / 2;
            const centerY = top + height / 2;

            // Position the anchor div at the center
            this.div.style.left = `${centerX}px`;
            this.div.style.top = `${centerY}px`;

            // Position and size the image container
            // Important: position relative to center point using negative offsets
            this.rotationWrapper.style.left = `-${width / 2}px`;
            this.rotationWrapper.style.top = `-${height / 2}px`;
            this.rotationWrapper.style.width = `${width}px`;
            this.rotationWrapper.style.height = `${height}px`;

            // Calculate relative rotation (account for map rotation)
            const mapHeading = this.map.getHeading() || 0;
            const relativeRotation = this.rotation - mapHeading;

            // Apply rotation
            this.rotationWrapper.style.transform = `rotate(${relativeRotation}deg)`;

            console.log({
                sw: { x: sw.x, y: sw.y },
                ne: { x: ne.x, y: ne.y },
                width, height, centerX, centerY
            });
        }

        onRemove() {
            if (this.listener) {
                google.maps.event.removeListener(this.listener);
                this.listener = null;
            }

            if (this.div && this.div.parentNode) {
                this.div.parentNode.removeChild(this.div);
            }

            this.div = null;
            this.rotationWrapper = null;
            this.img = null;
        }

    }
}
