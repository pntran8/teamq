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
            const div = document.createElement("div");
            div.style.borderStyle = "none";
            div.style.borderWidth = "0px";
            div.style.position = "absolute";

            const rotationWrapper = document.createElement("div");
            rotationWrapper.style.position = "absolute";
            rotationWrapper.style.transform = `rotate(${this.rotation}deg)`;
            rotationWrapper.style.transformOrigin = "center center";

            const img = document.createElement("img");
            img.src = this.imageSrc;
            img.style.width = "100%";
            img.style.height = "100%";
            img.style.position = "absolute";

            rotationWrapper.appendChild(img);
            div.appendChild(rotationWrapper);
            this.div = div;
            this.rotationWrapper = rotationWrapper;

            const panes = this.getPanes();
            if (panes) {
                panes.overlayLayer.appendChild(div);
            }
        }

        draw(): void {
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
        }

        onRemove() {
            if (this.div) {
                (this.div.parentNode as HTMLElement).removeChild(this.div);
                this.div = null;
            }
        }
    }
}