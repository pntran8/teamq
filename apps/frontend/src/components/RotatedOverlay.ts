import {
    OverlayView
} from '@react-google-maps/api';

// creates RotatedOverlay class INSIDE of the component so google is loaded
/*
export function createRotatedOverlayClass(): typeof google.maps.OverlayView {
  return class RotatedOverlay extends google.maps.OverlayView {
    div: HTMLDivElement | null = null;

    constructor(private position: google.maps.LatLngLiteral, private imageUrl: string) {
      super();
    }

 */
export function createRotatedOverlayClass(): typeof OverlayView {
    return
class RotatedOverlay extends google.maps.OverlayView {
    private bounds: google.maps.LatLngBounds;
    private imageSrc: string;
    private rotation: number;
    private div: HTMLDivElement | null;

    constructor(bounds: google.maps.LatLngBounds, imageSrc: string, rotation: number) {
        super();
        this.bounds = bounds;
        this.imageSrc = imageSrc;
        this.rotation = rotation;
        this.div = null;
    }

    onAdd() {
        const div = document.createElement("div");
        div.style.borderStyle = "none";
        div.style.borderWidth = "0px";
        div.style.position = "absolute";

        const img = document.createElement("img");
        img.src = this.imageSrc;
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.position = "absolute";
        img.style.transform = `rotate(${this.rotation}deg)`;
        img.style.transformOrigin = "center center";

        div.appendChild(img);
        this.div = div;

        const panes = this.getPanes();
        if(panes != null) {
            panes.overlayLayer.appendChild(div);
        }
    }

    draw(): void {
        const overlayProjection = this.getProjection();
        const sw = overlayProjection.fromLatLngToDivPixel(
            this.bounds.getSouthWest()
        ) as google.maps.Point;
        const ne = overlayProjection.fromLatLngToDivPixel(
            this.bounds.getNorthEast()
        ) as google.maps.Point;

        if (this.div) {
            this.div.style.left = `${sw.x}px`;
            this.div.style.top = `${ne.y}px`;
            this.div.style.width = `${ne.x - sw.x}px`;
            this.div.style.height = `${sw.y - ne.y}px`;
        }
    }

    onRemove() {
        if (this.div) {
            (this.div.parentNode as HTMLElement).removeChild(this.div);
            this.div = null;
        }
    }
}
}
