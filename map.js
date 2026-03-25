// Données des villages pour la carte
const villagesData = [
    {
        "nom": "Ziguinchor",
        "latitude": 12.5833,
        "longitude": -16.2667,
        "budget": 150000000,
        "actions": ["Education au risque", "Assistance aux victimes"],
        "source": "CNAMS",
        "type": "securite",
        "population": 200000,
        "description": "Chef-lieu de la région, centre administratif principal"
    },
    {
        "nom": "Bignona",
        "latitude": 12.8167,
        "longitude": -16.2333,
        "budget": 250000000,
        "actions": ["Education au risque", "Construction écoles"],
        "source": "CNAMS",
        "type": "securite",
        "population": 35000,
        "description": "Département important avec plusieurs projets éducatifs"
    },
    {
        "nom": "Oussouye",
        "latitude": 12.4833,
        "longitude": -16.5333,
        "budget": 180000000,
        "actions": ["Education au risque", "Soutien victimes"],
        "source": "CNAMS",
        "type": "securite",
        "population": 25000,
        "description": "Département du pays de Bidoung, zone d'influence importante"
    },
    {
        "nom": "Niaguis",
        "latitude": 12.6167,
        "longitude": -16.3167,
        "budget": 748842540,
        "actions": ["Remise à disposition des terres", "Déminage"],
        "source": "PTF",
        "type": "deminage",
        "population": 8000,
        "description": "Village prioritaire pour le déminage et la restitution des terres"
    },
    {
        "nom": "Sindian",
        "latitude": 12.7000,
        "longitude": -16.1500,
        "budget": 200000000,
        "actions": ["Déminage", "Sensibilisation"],
        "source": "PTF",
        "type": "deminage",
        "population": 12000,
        "description": "Zone de retour important, projets de déminage en cours"
    },
    {
        "nom": "Djibidione",
        "latitude": 12.6500,
        "longitude": -16.2000,
        "budget": 120000000,
        "actions": ["Construction forage", "Equipement santé"],
        "source": "ANRAC/PUDC",
        "type": "infrastructure",
        "population": 15000,
        "description": "Village avec projets d'hydraulique et de santé"
    },
    {
        "nom": "Nyassia",
        "latitude": 12.5333,
        "longitude": -16.4167,
        "budget": 95000000,
        "actions": ["Déminage", "Appui habitat"],
        "source": "PTF",
        "type": "deminage",
        "population": 10000,
        "description": "Zone de retour avec projets de reconstruction"
    },
    {
        "nom": "Toubacouta",
        "latitude": 12.7833,
        "longitude": -16.1167,
        "budget": 85000000,
        "actions": ["Construction école", "Résorption abris"],
        "source": "PDEC",
        "type": "infrastructure",
        "population": 18000,
        "description": "Projet éducatif majeur avec construction de salles de classe"
    },
    {
        "nom": "Kaguitte",
        "latitude": 12.8000,
        "longitude": -16.1000,
        "budget": 75000000,
        "actions": ["Construction école", "Equipement"],
        "source": "PDEC",
        "type": "infrastructure",
        "population": 12000,
        "description": "École élémentaire avec nouvelles infrastructures"
    },
    {
        "nom": "Boffa Bayotte",
        "latitude": 12.5667,
        "longitude": -16.4333,
        "budget": 65000000,
        "actions": ["Construction école", "Santé"],
        "source": "PDEC",
        "type": "infrastructure",
        "population": 9000,
        "description": "Centre éducatif et sanitaire en cours de développement"
    },
    {
        "nom": "Santhiaba",
        "latitude": 12.6167,
        "longitude": -16.2833,
        "budget": 45000000,
        "actions": ["Déminage", "Sensibilisation"],
        "source": "PTF",
        "type": "deminage",
        "population": 7000,
        "description": "Zone nécessitant des opérations de déminage"
    },
    {
        "nom": "Kataba",
        "latitude": 12.8000,
        "longitude": -16.1000,
        "budget": 35000000,
        "actions": ["Appui initiatives économiques", "Formation"],
        "source": "AGROPOLE SUD",
        "type": "socioeconomique",
        "population": 20000,
        "description": "Centre de développement économique et formation professionnelle"
    },
    {
        "nom": "Loudia Ouolof",
        "latitude": 12.7833,
        "longitude": -16.1167,
        "budget": 28000000,
        "actions": ["Incubation jeunes", "Initiatives femmes"],
        "source": "AGROPOLE SUD",
        "type": "socioeconomique",
        "population": 14000,
        "description": "Programme de soutien aux jeunes entrepreneurs et aux femmes"
    },
    {
        "nom": "Tenghory",
        "latitude": 12.5500,
        "longitude": -16.4500,
        "budget": 22000000,
        "actions": ["Initiatives économiques", "Formation"],
        "source": "AGROPOLE SUD",
        "type": "socioeconomique",
        "population": 11000,
        "description": "Zone avec projets de développement économique local"
    },
    {
        "nom": "Balla Ougonor",
        "latitude": 12.7333,
        "longitude": -16.1667,
        "budget": 55000000,
        "actions": ["Construction école", "Hygiène"],
        "source": "PDEC",
        "type": "infrastructure",
        "population": 13000,
        "description": "École avec bloc d'hygiène pour améliorer les conditions sanitaires"
    },
    {
        "nom": "Djirack",
        "latitude": 12.6167,
        "longitude": -16.3333,
        "budget": 40000000,
        "actions": ["Equipement santé", "Maternité"],
        "source": "CNAMS",
        "type": "infrastructure",
        "population": 16000,
        "description": "Amélioration des services de santé et équipement médical"
    }
];

// Variables globales pour la carte
let map;
let markers = [];

// Fonction pour obtenir la couleur selon le type de projet
function getMarkerColor(type) {
    const colors = {
        'deminage': '#EF4444',      // Rouge pour déminage
        'securite': '#3B82F6',      // Bleu pour sécurité
        'infrastructure': '#10B981', // Vert pour infrastructure
        'socioeconomique': '#F59E0B' // Orange pour socioéconomique
    };
    return colors[type] || '#6B7280'; // Gris par défaut
}

// Fonction pour obtenir l'icône selon le type de projet
function getMarkerIcon(type) {
    const icons = {
        'deminage': 'fas fa-bomb',
        'securite': 'fas fa-shield-alt',
        'infrastructure': 'fas fa-building',
        'socioeconomique': 'fas fa-users'
    };
    return icons[type] || 'fas fa-map-marker-alt';
}

// Fonction pour créer le popup content
function createPopupContent(village) {
    const budgetFormatted = new Intl.NumberFormat('fr-FR').format(village.budget) + ' FCFA';
    
    return `
        <div class="p-3 min-w-64">
            <h3 class="font-bold text-lg text-gray-800 mb-2">${village.nom}</h3>
            <div class="space-y-2 text-sm">
                <div class="flex items-center">
                    <i class="fas fa-coins text-yellow-600 mr-2"></i>
                    <span class="font-medium">Budget: ${budgetFormatted}</span>
                </div>
                <div class="flex items-center">
                    <i class="fas fa-hand-holding-usd text-blue-600 mr-2"></i>
                    <span>Source: ${village.source}</span>
                </div>
                <div class="flex items-center">
                    <i class="fas fa-users text-green-600 mr-2"></i>
                    <span>Population: ${village.population.toLocaleString()}</span>
                </div>
                <div class="mt-3">
                    <h4 class="font-semibold text-gray-700 mb-1">Actions principales:</h4>
                    <ul class="list-disc list-inside text-xs space-y-1">
                        ${village.actions.map(action => `<li>${action}</li>`).join('')}
                    </ul>
                </div>
                <div class="mt-2 text-xs text-gray-600 italic">
                    ${village.description}
                </div>
            </div>
        </div>
    `;
}

// Fonction pour initialiser la carte
document.addEventListener('DOMContentLoaded', function() {
    // Coordonnées du centre de la région de Ziguinchor
    const centerCoords = [12.5833, -16.2667];
    
    // Créer la carte
    map = L.map('map-container').setView(centerCoords, 9);
    
    // Ajouter la couche de tuiles OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(map);
    
    // Ajouter les marqueurs pour chaque village
    villagesData.forEach(village => {
        const markerColor = getMarkerColor(village.type);
        const iconClass = getMarkerIcon(village.type);
        
        // Créer une icône personnalisée
        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `
                <div style="
                    background-color: ${markerColor};
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 14px;
                    border: 3px solid white;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                    cursor: pointer;
                ">
                    <i class="${iconClass}"></i>
                </div>
            `,
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });
        
        // Créer le marqueur
        const marker = L.marker([village.latitude, village.longitude], {
            icon: customIcon
        });
        
        // Ajouter le popup
        marker.bindPopup(createPopupContent(village));
        
        // Ajouter le marqueur à la carte
        marker.addTo(map);
        markers.push(marker);
        
        // Ajouter des événements de survol
        marker.on('mouseover', function(e) {
            this.openPopup();
        });
    });
    
    // Ajouter une échelle
    L.control.scale().addTo(map);
    
    // Ajouter un contrôle de couches
    const overlays = {};
    
    // Créer des groupes de marqueurs par type
    const types = ['deminage', 'securite', 'infrastructure', 'socioeconomique'];
    
    types.forEach(type => {
        const filteredVillages = villagesData.filter(v => v.type === type);
        if (filteredVillages.length > 0) {
            const group = L.layerGroup();
            filteredVillages.forEach(village => {
                const marker = markers.find(m => 
                    m.getLatLng().lat === village.latitude && 
                    m.getLatLng().lng === village.longitude
                );
                if (marker) {
                    group.addLayer(marker);
                }
            });
            
            const typeNames = {
                'deminage': 'Déminage',
                'securite': 'Sécurité',
                'infrastructure': 'Infrastructure',
                'socioeconomique': 'Socio-économique'
            };
            
            overlays[typeNames[type]] = group;
        }
    });
    
    // Ajouter le contrôle des couches
    L.control.layers(null, overlays, {
        collapsed: true,
        position: 'topright'
    }).addTo(map);
    
    // Ajouter un bouton pour recentrer la carte
    const resetButton = L.control({position: 'topleft'});
    resetButton.onAdd = function(map) {
        const div = L.DomUtil.create('div', 'leaflet-bar leaflet-control leaflet-control-custom');
        div.innerHTML = `
            <button style="
                background: white;
                border: none;
                padding: 8px 12px;
                cursor: pointer;
                font-size: 14px;
                border-radius: 4px;
                box-shadow: 0 1px 5px rgba(0,0,0,0.65);
            " onclick="map.setView([12.5833, -16.2667], 9);">
                <i class="fas fa-crosshairs"></i> Centrer
            </button>
        `;
        return div;
    };
    resetButton.addTo(map);
    
    // Ajouter des styles personnalisés pour la carte
    const style = document.createElement('style');
    style.textContent = `
        .leaflet-popup-content-wrapper {
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        }
        .leaflet-popup-tip {
            box-shadow: 0 3px 10px rgba(0,0,0,0.15);
        }
        .custom-marker {
            background: none !important;
            border: none !important;
        }
        .leaflet-control-layers {
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        }
        .leaflet-control-layers-toggle {
            border-radius: 4px;
        }
    `;
    document.head.appendChild(style);
    
    console.log('Carte interactive initialisée avec', villagesData.length, 'villages');
});

// Fonction pour filtrer les marqueurs par budget
function filterMarkersByBudget(minBudget, maxBudget) {
    markers.forEach(marker => {
        const village = villagesData.find(v => 
            v.latitude === marker.getLatLng().lat && 
            v.longitude === marker.getLatLng().lng
        );
        
        if (village && village.budget >= minBudget && village.budget <= maxBudget) {
            marker.addTo(map);
        } else {
            map.removeLayer(marker);
        }
    });
}

// Fonction pour afficher tous les marqueurs
function showAllMarkers() {
    markers.forEach(marker => {
        marker.addTo(map);
    });
}