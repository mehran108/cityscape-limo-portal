import { Component, AfterViewInit, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';
import 'ol/ol.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import { Feature } from 'ol';
import { Point } from 'ol/geom';
import { Vector as VectorLayer } from 'ol/layer';
import { Vector as VectorSource } from 'ol/source';
import { Style, Icon } from 'ol/style';
import { HttpClient } from '@angular/common/http';
import { UIModule } from '../../ui.module';
import { CommonModule } from '@angular/common';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  standalone: true,
  imports: [UIModule, CommonModule, AutoCompleteModule, TooltipModule],
  selector: 'app-map-location',
  templateUrl: './map-location.component.html',
  styleUrls: ['./map-location.component.css']
})
export class MapLocationComponent implements AfterViewInit, OnChanges {
  @Input() initialPickupLocation: string = '';
  @Input() initialDestination: string = '';
  @Input() flightNo: string = '';
  @Input() noOfHours: number = 0;
  @Output() pickupLocationSelected = new EventEmitter<any>();
  @Output() destinationSelected = new EventEmitter<any>();
  @Output() flightNoChange = new EventEmitter<string>();
  @Output() hoursChange = new EventEmitter<number>();

  map!: Map;
  pickupLayer!: VectorLayer;
  destinationLayer!: VectorLayer;

  // ✅ PrimeNG Autocomplete Variables
  pickupQuery = '';
  destinationQuery = '';
  pickupSuggestions: any[] = [];
  destinationSuggestions: any[] = [];

  // ✅ Store Pickup & Destination Coordinates
  pickupCoords: [number, number] | null = null;
  destinationCoords: [number, number] | null = null;

  // ✅ Distance & Travel Time
  distance = '';
  travelTime = '';

  // ✅ OpenRouteService API Key
  openRouteApiKey = '5b3ce3597851110001cf6248e31edb8783f3493f8fbe8cb8bbb56eae'; // Replace with your key

  constructor(private http: HttpClient) {}

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['initialPickupLocation'] && this.initialPickupLocation) {
      this.pickupQuery = this.initialPickupLocation;
      this.fetchAddressSuggestions({ query: this.initialPickupLocation }, 'pickup');
    }
    if (changes['initialDestination'] && this.initialDestination) {
      this.destinationQuery = this.initialDestination;
      this.fetchAddressSuggestions({ query: this.initialDestination }, 'destination');
    }

    // If both locations are set initially, calculate distance
    if (this.initialPickupLocation && this.initialDestination) {
      this.http.get<any[]>(`https://nominatim.openstreetmap.org/search?format=json&q=${this.initialPickupLocation}`)
        .subscribe(pickupData => {
          if (pickupData.length > 0) {
            const pickup = pickupData[0];
            this.pickupCoords = [parseFloat(pickup.lon), parseFloat(pickup.lat)];
            this.addMarker(this.pickupCoords, 'pickup');

            // Now get destination coordinates
            this.http.get<any[]>(`https://nominatim.openstreetmap.org/search?format=json&q=${this.initialDestination}`)
              .subscribe(destData => {
                if (destData.length > 0) {
                  const dest = destData[0];
                  this.destinationCoords = [parseFloat(dest.lon), parseFloat(dest.lat)];
                  this.addMarker(this.destinationCoords, 'destination');

                  // Calculate distance once we have both coordinates
                  this.calculateDistanceAndTime();
                }
              });
          }
        });
    }
  }

  onFlightNoChange(event: any): void {
    console.log('Flight number changed:', event.target.value);
    this.flightNo = event.target.value;
    this.flightNoChange.emit(this.flightNo);
  }
  noOfHoursChange(event: any): void {
    
    this.noOfHours = event.target.value;;
    this.hoursChange.emit(this.noOfHours);
  } 
  // ✅ Initialize OpenStreetMap using OpenLayers
  initializeMap(): void {
    this.map = new Map({
      target: 'map',
      layers: [
        new TileLayer({
          source: new OSM() // ✅ Uses OpenStreetMap
        })
      ],
      view: new View({
        center: fromLonLat([-74.0060, 40.7128]), // Default to New York
        zoom: 12
      })
    });

    // ✅ Layers for markers
    this.pickupLayer = new VectorLayer({ source: new VectorSource() });
    this.destinationLayer = new VectorLayer({ source: new VectorSource() });

    this.map.addLayer(this.pickupLayer);
    this.map.addLayer(this.destinationLayer);
  }

  // ✅ Fetch Address Suggestions from Nominatim API
  fetchAddressSuggestions(event: any, type: 'pickup' | 'destination') {
    const query = event.query;
    if (!query) return;

    this.http.get<any[]>(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`)
      .subscribe(data => {
        const suggestions = data.map(location => ({
          display_name: location.display_name,
          lon: location.lon,
          lat: location.lat
        }));

        if (type === 'pickup') {
          this.pickupSuggestions = suggestions;
        } else {
          this.destinationSuggestions = suggestions;
        }
      });
  }

  // ✅ Handle Address Selection
  selectAddress(address: any, type: 'pickup' | 'destination') {
    const lonLat: [number, number] = [parseFloat(address.lon), parseFloat(address.lat)];
    this.addMarker(lonLat, type);

    if (type === 'pickup') {
      this.pickupCoords = lonLat;
      this.pickupLocationSelected.emit({
        display_name: address.display_name,
        coordinates: lonLat
      });
    } else {
      this.destinationCoords = lonLat;
      this.destinationSelected.emit({
        display_name: address.display_name,
        coordinates: lonLat
      });
    }

    // ✅ Calculate Distance & Time when both addresses are selected
    if (this.pickupCoords && this.destinationCoords) {
      this.calculateDistanceAndTime();
    }
  }

  // ✅ Add Marker for Selected Location
  addMarker(lonLat: [number, number], type: 'pickup' | 'destination'): void {
    const feature = new Feature({
      geometry: new Point(fromLonLat(lonLat))
    });

    feature.setStyle(new Style({
      image: new Icon({
        src: type === 'pickup'
          ? 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
          : 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
        scale: 0.7
      })
    }));

    if (type === 'pickup') {
      this.pickupLayer.getSource()?.clear();
      this.pickupLayer.getSource()?.addFeature(feature);
    } else {
      this.destinationLayer.getSource()?.clear();
      this.destinationLayer.getSource()?.addFeature(feature);
    }

    this.map.getView().setCenter(fromLonLat(lonLat));
    this.map.getView().setZoom(14);
  }

  // ✅ Calculate Distance & Travel Time using OpenRouteService
  calculateDistanceAndTime() {
    if (!this.pickupCoords || !this.destinationCoords) return;

    // const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${this.openRouteApiKey}&start=${this.pickupCoords[0]},${this.pickupCoords[1]}&end=${this.destinationCoords[0]},${this.destinationCoords[1]}`;
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${this.openRouteApiKey}&start=${this.pickupCoords.toString()}&end=${this.destinationCoords.toString()}`;
    this.http.get<any>(url).subscribe(response => {
      if (response.features && response.features.length) {
        const route = response.features[0];
        this.distance = (route.properties.summary.distance / 1000).toFixed(2) + ' km'; // Convert meters to km
        this.travelTime = Math.ceil(route.properties.summary.duration / 60) + ' min'; // Convert seconds to minutes
      }
    }, error => {
      console.error('Error fetching distance/time:', error);
      this.distance = 'Error fetching distance';
      this.travelTime = 'Error fetching time';
    });
  }
  onPickupChange(event: any): void {
        this.pickupLocationSelected.emit({
        display_name: event,
        coordinates: this.pickupCoords
      });
  }
  onDestinationChange(event: any): void {
        this.destinationSelected.emit({
        display_name: event,
        coordinates: this.destinationCoords
      });
  }
}
