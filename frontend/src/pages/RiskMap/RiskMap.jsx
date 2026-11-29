
import React, { useState, useMemo, useEffect } from 'react';

import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Tooltip,
    useMap
} from 'react-leaflet';

import { useNavigate } from 'react-router-dom';

import 'leaflet/dist/leaflet.css';

import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/firebase.js';

import {
    riskLevels,
    indicatorTypes,
    getRiskColor
} from '../../data/regions.js';

import {
    Card,
    FilterPanel,
    RiskBadge
} from '../../components/ui/Components.jsx';

import './RiskMap.css';


function RecenterMap({ lat, lng, zoom }) {
    const map = useMap();

    useEffect(() => {
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
            map.setView([lat, lng], zoom || 7, {
                animate: true
            });
        }
    }, [lat, lng, zoom, map]);

    return null;
}


function RiskMap() {
    const navigate = useNavigate();

    const [regionsData, setRegionsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [filters, setFilters] = useState({
        state: '',
        risk: '',
        indicator: 'sex_ratio'
    });

    const [selectedRegion, setSelectedRegion] = useState(null);


    // Fetch district records from Firebase
    useEffect(() => {
        async function fetchRegions() {
            try {
                const snapshot = await getDocs(
                    collection(db, 'districts')
                );

                const data = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                setRegionsData(data);

            } catch (err) {
                console.error('Risk Map Firebase Error:', err);
                setError(err.message);

            } finally {
                setLoading(false);
            }
        }

        fetchRegions();
    }, []);


    // Build state filter dynamically
    const dynamicStateList = useMemo(() => {
        const states = [
            ...new Set(
                regionsData
                    .map(region => region.state_name)
                    .filter(Boolean)
            )
        ].sort();

        return states.map(state => ({
            value: state,
            label: state
        }));
    }, [regionsData]);


    // Calculate risk statistics
    const riskStats = useMemo(() => ({
        total: regionsData.length,

        low: regionsData.filter(
            region => region.risk_level === 'Low'
        ).length,

        moderate: regionsData.filter(
            region => region.risk_level === 'Moderate'
        ).length,

        high: regionsData.filter(
            region => region.risk_level === 'High'
        ).length,

        critical: regionsData.filter(
            region => region.risk_level === 'Critical'
        ).length

    }), [regionsData]);


    // Apply filters
    const filteredRegions = useMemo(() => {
        return regionsData.filter(region => {
            if (
                filters.state &&
                region.state_name !== filters.state
            ) {
                return false;
            }

            if (
                filters.risk &&
                region.risk_level !== filters.risk
            ) {
                return false;
            }

            return true;
        });
    }, [filters, regionsData]);


    // Handle filter changes
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));

        setSelectedRegion(null);
    };


    // Loading state
    if (loading) {
        return (
            <div className="risk-map-page risk-map-status">
                <div className="status-card">
                    <div className="status-spinner"></div>
                    <h3>Loading Risk Map</h3>
                    <p>Fetching district-level information...</p>
                </div>
            </div>
        );
    }


    // Error state
    if (error) {
        return (
            <div className="risk-map-page risk-map-status">
                <div className="status-card">
                    <h3>Unable to load Risk Map</h3>
                    <p>{error}</p>
                    <button
                        className="btn btn-primary"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }


    return (
        <div className="risk-map-page">

            {/* PAGE HEADER */}
            <section className="risk-map-header container">

                <div className="risk-map-heading">
                    <div>
                        <span className="section-eyebrow">
                            SHIELD INTELLIGENCE
                        </span>

                        <h1>Gender Risk Map</h1>

                        <p>
                            Explore district-level gender inequality
                            indicators and identify areas requiring
                            focused attention.
                        </p>
                    </div>

                    <div className="district-count">
                        <span className="count-label">
                            DISTRICTS COVERED
                        </span>

                        <strong>
                            {riskStats.total.toLocaleString('en-IN')}
                        </strong>

                        <span className="count-caption">
                            Across India
                        </span>
                    </div>
                </div>


                {/* RISK SUMMARY CARDS */}
                <div className="risk-summary-grid">

                    <div className="risk-summary-card total-card">
                        <div className="summary-icon">⌖</div>
                        <div>
                            <span>Total Districts</span>
                            <strong>{riskStats.total}</strong>
                        </div>
                    </div>

                    <div className="risk-summary-card">
                        <span className="summary-dot low-dot"></span>
                        <div>
                            <span>Low Risk</span>
                            <strong>{riskStats.low}</strong>
                        </div>
                    </div>

                    <div className="risk-summary-card">
                        <span className="summary-dot moderate-dot"></span>
                        <div>
                            <span>Moderate Risk</span>
                            <strong>{riskStats.moderate}</strong>
                        </div>
                    </div>

                    <div className="risk-summary-card">
                        <span className="summary-dot high-dot"></span>
                        <div>
                            <span>High Risk</span>
                            <strong>{riskStats.high}</strong>
                        </div>
                    </div>

                    <div className="risk-summary-card">
                        <span className="summary-dot critical-dot"></span>
                        <div>
                            <span>Critical Risk</span>
                            <strong>{riskStats.critical}</strong>
                        </div>
                    </div>

                </div>


                {/* FILTER SECTION */}
                <div className="risk-filter-section">

                    <div className="filter-heading">
                        <div>
                            <h3>Explore Districts</h3>
                            <p>
                                Filter the map to find specific
                                regions and risk categories.
                            </p>
                        </div>

                        <button
                            className="reset-filters"
                            onClick={() => {
                                setFilters({
                                    state: '',
                                    risk: '',
                                    indicator: 'sex_ratio'
                                });
                                setSelectedRegion(null);
                            }}
                        >
                            Reset Filters
                        </button>
                    </div>

                    <FilterPanel
                        filters={[
                            {
                                key: 'state',
                                label: 'State',
                                options: dynamicStateList
                            },
                            {
                                key: 'risk',
                                label: 'Risk Level',
                                options: riskLevels
                            },
                            {
                                key: 'indicator',
                                label: 'Primary Metric',
                                options: indicatorTypes
                            }
                        ]}
                        values={filters}
                        onChange={handleFilterChange}
                    />

                </div>

            </section>


            {/* MAP SECTION */}
            <section className="risk-map-workspace">

                <div className="map-workspace-header">
                    <div>
                        <h3>Geographical Risk Distribution</h3>
                        <p>
                            Select any district marker to explore
                            its gender equity indicators.
                        </p>
                    </div>

                    <span className="map-live-indicator">
                        <span></span>
                        {filteredRegions.length} Districts Displayed
                    </span>
                </div>


                <div className="map-layout">

                    {/* INTERACTIVE MAP */}
                    <div className="map-wrapper">

                        <MapContainer
                            center={[22.5937, 78.9629]}
                            zoom={5}
                            className="leaflet-container"
                            scrollWheelZoom={true}
                        >

                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />

                            {selectedRegion && (
                                <RecenterMap
                                    lat={Number(selectedRegion.lat)}
                                    lng={Number(selectedRegion.lng)}
                                    zoom={8}
                                />
                            )}

                            {filteredRegions.map(region => {

                                const lat = Number(region.lat);
                                const lng = Number(region.lng);

                                if (
                                    !Number.isFinite(lat) ||
                                    !Number.isFinite(lng)
                                ) {
                                    return null;
                                }

                                const color = getRiskColor(
                                    region.risk_level
                                );

                                return (
                                    <CircleMarker
                                        key={region.region_id || region.id}
                                        center={[lat, lng]}
                                        pathOptions={{
                                            color,
                                            fillColor: color,
                                            fillOpacity: 0.75,
                                            weight: 2
                                        }}
                                        radius={
                                            selectedRegion?.region_id === region.region_id
                                                ? 12
                                                : 8
                                        }
                                        eventHandlers={{
                                            click: () => setSelectedRegion(region)
                                        }}
                                    >

                                        <Tooltip
                                            direction="top"
                                            offset={[0, -10]}
                                            opacity={1}
                                        >
                                            <div className="map-tooltip">

                                                <strong>
                                                    {region.district_name},
                                                    {' '}
                                                    {region.state_name}
                                                </strong>

                                                <div className="mt-1">
                                                    <RiskBadge
                                                        level={region.risk_level}
                                                    />
                                                </div>

                                                <div className="tooltip-metrics">
                                                    <div>
                                                        Risk Score:
                                                        {' '}
                                                        <strong>
                                                            {region.gender_risk_score ?? 'N/A'}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        Sex Ratio:
                                                        {' '}
                                                        <strong>
                                                            {region.sex_ratio ?? 'N/A'}
                                                        </strong>
                                                    </div>
                                                </div>

                                            </div>
                                        </Tooltip>

                                    </CircleMarker>
                                );
                            })}

                        </MapContainer>


                        {/* FLOATING MAP LEGEND */}
                        <div className="map-legend">

                            <h4>Risk Classification</h4>

                            <div className="legend-items">

                                <div className="legend-item">
                                    <span className="legend-color low-dot"></span>
                                    Low
                                    <span>0–39</span>
                                </div>

                                <div className="legend-item">
                                    <span className="legend-color moderate-dot"></span>
                                    Moderate
                                    <span>40–59</span>
                                </div>

                                <div className="legend-item">
                                    <span className="legend-color high-dot"></span>
                                    High
                                    <span>60–74</span>
                                </div>

                                <div className="legend-item">
                                    <span className="legend-color critical-dot"></span>
                                    Critical
                                    <span>75–100</span>
                                </div>

                            </div>
                        </div>

                    </div>


                    {/* DISTRICT INFORMATION PANEL */}
                    <aside className="region-panel">

                        {selectedRegion ? (

                            <Card className="panel-card">

                                <div className="panel-header">

                                    <div>
                                        <span className="panel-eyebrow">
                                            DISTRICT OVERVIEW
                                        </span>

                                        <h2>
                                            {selectedRegion.district_name}
                                        </h2>

                                        <p className="state-name">
                                            {selectedRegion.state_name}
                                        </p>
                                    </div>

                                    <RiskBadge
                                        level={selectedRegion.risk_level}
                                    />

                                </div>


                                <div className="panel-score">

                                    <div
                                        className="score-circle"
                                        style={{
                                            borderColor: getRiskColor(selectedRegion.risk_level),
                                            color: getRiskColor(selectedRegion.risk_level)
                                        }}
                                    >
                                        {selectedRegion.gender_risk_score ?? 'N/A'}
                                    </div>

                                    <div>
                                        <h4>Gender Risk Score</h4>
                                        <p className="primary-factor">
                                            Key Factor: {selectedRegion.primary_risk_factor || 'N/A'}
                                        </p>
                                    </div>

                                </div>


                                <div className="panel-section-title">
                                    Key Indicators
                                </div>


                                <div className="panel-metrics">

                                    <div className="metric-row">
                                        <span className="metric-label">
                                            Sex Ratio
                                        </span>

                                        <span className={`metric-value ${selectedRegion.sex_ratio < 900
                                                ? 'text-critical'
                                                : ''
                                            }`}>
                                            {selectedRegion.sex_ratio != null
                                                ? Number(selectedRegion.sex_ratio).toFixed(0)
                                                : 'N/A'}
                                        </span>
                                    </div>


                                    <div className="metric-row">
                                        <span className="metric-label">
                                            Female Literacy
                                        </span>

                                        <span className="metric-value">
                                            {selectedRegion.female_literacy ?? 'N/A'}%
                                        </span>
                                    </div>


                                    <div className="metric-row">
                                        <span className="metric-label">
                                            Child Marriage Rate
                                        </span>

                                        <span className="metric-value">
                                            {selectedRegion.child_marriage_rate ?? 'N/A'}%
                                        </span>
                                    </div>


                                    <div className="metric-row">
                                        <span className="metric-label">
                                            Female Labor Force
                                        </span>

                                        <span className="metric-value">
                                            {selectedRegion.female_labor_participation ?? 'N/A'}%
                                        </span>
                                    </div>


                                    <div className="metric-row">
                                        <span className="metric-label">
                                            Total Population
                                        </span>

                                        <span className="metric-value">
                                            {selectedRegion.population != null
                                                ? Number(selectedRegion.population).toLocaleString('en-IN')
                                                : 'N/A'}
                                        </span>
                                    </div>

                                </div>


                                <div className="primary-factor-box">
                                    <span>Primary Risk Factor</span>
                                    <strong>
                                        {selectedRegion.primary_risk_factor || 'Not specified'}
                                    </strong>
                                </div>


                                <div className="panel-actions">

                                    <button
                                        className="btn btn-primary w-100"
                                        onClick={() => navigate(`/region/${selectedRegion.region_id}`)}
                                    >
                                        View Full Analysis →
                                    </button>

                                    <button
                                        className="btn btn-outline w-100"
                                        onClick={() => setSelectedRegion(null)}
                                    >
                                        Clear Selection
                                    </button>

                                </div>

                            </Card>

                        ) : (

                            <div className="empty-panel">

                                <div className="empty-panel-icon">
                                    <svg
                                        width="34"
                                        height="34"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 16v-4" />
                                        <path d="M12 8h.01" />
                                    </svg>
                                </div>

                                <h3>District Insights</h3>

                                <p>
                                    Select any district marker on the map
                                    to explore its gender equity indicators,
                                    risk score and regional information.
                                </p>

                                <div className="empty-panel-hint">
                                    Click a coloured marker to get started
                                </div>

                            </div>

                        )}

                    </aside>

                </div>

            </section>

        </div>
    );
}

export default RiskMap;
