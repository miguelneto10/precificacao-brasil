import { useState, useEffect, useRef } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

interface LocationSelectorProps {
  value?: {
    address?: string;
    coordinates?: { lat?: number; lng?: number };
  };
  onChange: (location: {
    address: string;
    coordinates: { lat: number; lng: number };
  }) => void;
}

const LocationSelector = ({ value, onChange }: LocationSelectorProps) => {
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [address, setAddress] = useState(value?.address || "");

  // Provide default value
  const locationValue = value || { address: "", coordinates: { lat: 0, lng: 0 } };
  const [apiKey, setApiKey] = useState("");
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);

  const loadMap = async () => {
    if (!apiKey) return;

    try {
      const loader = new Loader({
        apiKey: apiKey,
        version: "weekly",
        libraries: ["places", "geometry"],
      });

      const google = await loader.load();

      if (mapRef.current) {
        const defaultCoordinates: { lat: number; lng: number } = (value?.coordinates?.lat && value?.coordinates?.lng) 
          ? { lat: value.coordinates.lat, lng: value.coordinates.lng }
          : { lat: -23.550520, lng: -46.633308 }; // São Paulo default
        const map = new google.maps.Map(mapRef.current, {
          center: defaultCoordinates,
          zoom: 15,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });

        mapInstanceRef.current = map;

        // Add marker if there's an existing location
        if (value?.coordinates && value.coordinates.lat && value.coordinates.lng) {
          const marker = new google.maps.Marker({
            position: { lat: value.coordinates.lat, lng: value.coordinates.lng },
            map: map,
            draggable: true,
          });

          markerRef.current = marker;

          // Handle marker drag
          marker.addListener("dragend", () => {
            const position = marker.getPosition();
            if (position) {
              const lat = position.lat();
              const lng = position.lng();
              
              // Reverse geocoding to get address
              const geocoder = new google.maps.Geocoder();
              geocoder.geocode(
                { location: { lat, lng } },
                (results, status) => {
                  if (status === "OK" && results?.[0]) {
                    const newAddress = results[0].formatted_address;
                    setAddress(newAddress);
                    onChange({
                      address: newAddress,
                      coordinates: { lat, lng },
                    });
                  }
                }
              );
            }
          });
        }

        // Handle map clicks
        map.addListener("click", (event: google.maps.MapMouseEvent) => {
          const lat = event.latLng?.lat();
          const lng = event.latLng?.lng();

          if (lat && lng) {
            // Remove existing marker
            if (markerRef.current) {
              markerRef.current.setMap(null);
            }

            // Add new marker
            const marker = new google.maps.Marker({
              position: { lat, lng },
              map: map,
              draggable: true,
            });

            markerRef.current = marker;

            // Reverse geocoding
            const geocoder = new google.maps.Geocoder();
            geocoder.geocode(
              { location: { lat, lng } },
              (results, status) => {
                if (status === "OK" && results?.[0]) {
                  const newAddress = results[0].formatted_address;
                  setAddress(newAddress);
                  onChange({
                    address: newAddress,
                    coordinates: { lat, lng },
                  });
                }
              }
            );

            // Handle marker drag
            marker.addListener("dragend", () => {
              const position = marker.getPosition();
              if (position) {
                const newLat = position.lat();
                const newLng = position.lng();
                
                const geocoder = new google.maps.Geocoder();
                geocoder.geocode(
                  { location: { lat: newLat, lng: newLng } },
                  (results, status) => {
                    if (status === "OK" && results?.[0]) {
                      const newAddress = results[0].formatted_address;
                      setAddress(newAddress);
                      onChange({
                        address: newAddress,
                        coordinates: { lat: newLat, lng: newLng },
                      });
                    }
                  }
                );
              }
            });
          }
        });

        setIsMapLoaded(true);
      }
    } catch (error) {
      console.error("Erro ao carregar o mapa:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar o mapa. Verifique a chave da API.",
        variant: "destructive",
      });
    }
  };

  const searchAddress = async () => {
    if (!apiKey || !address.trim()) return;

    try {
      const loader = new Loader({
        apiKey: apiKey,
        version: "weekly",
        libraries: ["places", "geometry"],
      });

      const google = await loader.load();
      const geocoder = new google.maps.Geocoder();

      geocoder.geocode({ address }, (results, status) => {
        if (status === "OK" && results?.[0]) {
          const location = results[0].geometry.location;
          const lat = location.lat();
          const lng = location.lng();
          const formattedAddress = results[0].formatted_address;

          setAddress(formattedAddress);
          onChange({
            address: formattedAddress,
            coordinates: { lat, lng },
          });

          // Update map if loaded
          if (mapInstanceRef.current) {
            mapInstanceRef.current.setCenter({ lat, lng });
            
            // Remove existing marker
            if (markerRef.current) {
              markerRef.current.setMap(null);
            }

            // Add new marker
            const marker = new google.maps.Marker({
              position: { lat, lng },
              map: mapInstanceRef.current,
              draggable: true,
            });

            markerRef.current = marker;

            // Handle marker drag
            marker.addListener("dragend", () => {
              const position = marker.getPosition();
              if (position) {
                const newLat = position.lat();
                const newLng = position.lng();
                
                geocoder.geocode(
                  { location: { lat: newLat, lng: newLng } },
                  (results, status) => {
                    if (status === "OK" && results?.[0]) {
                      const newAddress = results[0].formatted_address;
                      setAddress(newAddress);
                      onChange({
                        address: newAddress,
                        coordinates: { lat: newLat, lng: newLng },
                      });
                    }
                  }
                );
              }
            });
          }
        } else {
          toast({
            title: "Endereço não encontrado",
            description: "Não foi possível localizar o endereço informado.",
            variant: "destructive",
          });
        }
      });
    } catch (error) {
      console.error("Erro na busca:", error);
      toast({
        title: "Erro",
        description: "Erro ao buscar o endereço.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (apiKey) {
      loadMap();
    }
  }, [apiKey]);

  if (!apiKey) {
    return (
      <div className="space-y-4">
        <div className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg">
          <p className="text-sm text-yellow-800">
            Para usar o seletor de localização, insira sua chave da API do Google Maps:
          </p>
          <div className="flex gap-2 mt-2">
            <Input
              type="password"
              placeholder="Chave da API do Google Maps"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <Button 
              type="button"
              onClick={() => apiKey && loadMap()}
              disabled={!apiKey}
            >
              Conectar
            </Button>
          </div>
          <p className="text-xs text-yellow-600 mt-1">
            Obtenha sua chave em: https://console.cloud.google.com/
          </p>
        </div>
        
        <div>
          <Input
            placeholder="Digite o endereço manualmente"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              if (e.target.value.trim()) {
                onChange({
                  address: e.target.value,
                  coordinates: { lat: 0, lng: 0 },
                });
              }
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Digite um endereço para buscar"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && searchAddress()}
        />
        <Button 
          type="button"
          onClick={searchAddress}
          disabled={!address.trim()}
        >
          <MapPin className="h-4 w-4" />
        </Button>
      </div>
      
      <Card>
        <CardContent className="p-0">
          <div
            ref={mapRef}
            className="h-64 w-full rounded-lg"
            style={{ minHeight: "256px" }}
          />
          {!isMapLoaded && apiKey && (
            <div className="h-64 flex items-center justify-center bg-muted rounded-lg">
              <p className="text-muted-foreground">Carregando mapa...</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {value?.coordinates && value.coordinates.lat !== 0 && value.coordinates.lng !== 0 && (
        <p className="text-sm text-muted-foreground">
          Coordenadas: {value.coordinates.lat.toFixed(6)}, {value.coordinates.lng.toFixed(6)}
        </p>
      )}
    </div>
  );
};

export default LocationSelector;