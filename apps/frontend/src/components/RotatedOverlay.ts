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


    constructor(bounds: google.maps.LatLngBounds, imageSrc: string, rotation: number, map: google.maps.Map) {
        super();
        this.bounds = bounds;
        this.imageSrc = imageSrc;
        this.rotation = rotation;
        this.div = null;
        this.map = map;
    }

        onAdd() {
            const outerDiv = document.createElement("div");
            outerDiv.style.position = "absolute";
            outerDiv.style.overflow = "visible"; // very important

            const rotationWrapper = document.createElement("div");
            rotationWrapper.style.position = "absolute";
            rotationWrapper.style.top = "50%";
            rotationWrapper.style.left = "50%";
            rotationWrapper.style.transformOrigin = "center center";
            rotationWrapper.style.willChange = "transform";

            const img = document.createElement("img");
            img.src = this.imageSrc;
            img.style.width = "100%";
            img.style.height = "100%";
            img.style.objectFit = "contain";
            img.style.transform = "translate(-50%, -50%)";
            img.style.position = "absolute";
            img.style.top = "50%";
            img.style.left = "50%";

            rotationWrapper.appendChild(img);
            outerDiv.appendChild(rotationWrapper);

            this.div = outerDiv;
            this.img = img;
            this.rotationWrapper = rotationWrapper;

            const panes = this.getPanes();
            panes?.overlayLayer.appendChild(outerDiv);
        }

        draw(): void {
            if (!this.div || !this.rotationWrapper) return;

            const overlayProjection = this.getProjection();
            const sw = overlayProjection.fromLatLngToDivPixel(this.bounds.getSouthWest());
            const ne = overlayProjection.fromLatLngToDivPixel(this.bounds.getNorthEast());

            const width = ne.x - sw.x;
            const height = sw.y - ne.y;

            // Outer div is axis-aligned to map
            this.div.style.left = `${sw.x}px`;
            this.div.style.top = `${ne.y}px`;
            this.div.style.width = `${width}px`;
            this.div.style.height = `${height}px`;

            // Inner wrapper is centered and rotated
            const heading = this.map?.getHeading?.() || 0;
            const correctedRotation = this.rotation - heading;

            this.rotationWrapper.style.width = `${width}px`;
            this.rotationWrapper.style.height = `${height}px`;
            this.rotationWrapper.style.transform = `translate(-50%, -50%) rotate(${correctedRotation}deg)`;
        }

        onRemove() {
            if (this.div?.parentNode) {
                this.div.parentNode.removeChild(this.div);
            }
            this.div = null;
            this.img = null;
            this.rotationWrapper = null;
        }
    }
}
