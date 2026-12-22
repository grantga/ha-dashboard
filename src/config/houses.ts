export interface CameraConfig {
  id: string;
  name: string;
  entityId: string;
  motionEntityId: string;
}

export interface RoomConfig {
  id: string;
  name: string;
  mediaPlayerIds: string[];
  /** Basement is the existing full-control page, not a media room. */
  basement?: boolean;
}

export interface ThermostatConfig {
  id: string;
  name: string;
  entityId: string;
}

export interface HouseConfig {
  id: 'seattle' | 'suncadia';
  name: string;
  path: string;
  thermostats: ThermostatConfig[];
  cameras: CameraConfig[];
  rooms: RoomConfig[];
}

export const SEATTLE: HouseConfig = {
  id: 'seattle',
  name: 'Seattle',
  path: '/seattle',
  thermostats: [
    {
      id: 'trane',
      name: 'Trane XL850',
      entityId: 'climate.thermostat_1_nativezone_thermostat_1_nativezone',
    },
  ],
  cameras: [
    {
      id: 'outside',
      name: 'Outside',
      entityId: 'camera.outside_outside',
      motionEntityId: 'event.outside_outside_motion',
    },
    {
      id: 'outside-camera',
      name: 'Outside camera',
      entityId: 'camera.outside_outside_camera',
      motionEntityId: 'event.outside_outside_camera_motion',
    },
    {
      id: 'alexs-room',
      name: "Alex's Room",
      entityId: 'camera.kids_room_alexs_room',
      motionEntityId: 'event.kids_room_alexs_room_motion',
    },
  ],
  rooms: [
    { id: 'basement', name: 'Basement', mediaPlayerIds: [], basement: true },
    { id: 'den', name: 'Den', mediaPlayerIds: ['media_player.den_tv', 'media_player.roku_input_4'] },
    { id: 'office', name: 'Office', mediaPlayerIds: ['media_player.office_tube'] },
    { id: 'maxs-room', name: "Max's Room", mediaPlayerIds: ['media_player.maxs_room'] },
    { id: 'alexs-room', name: "Alex's Room", mediaPlayerIds: ['media_player.alexs_room'] },
    { id: 'living-room', name: 'Living Room', mediaPlayerIds: ['media_player.living_room'] },
    { id: 'master-bedroom', name: 'Master Bedroom', mediaPlayerIds: ['media_player.master_bedroom'] },
  ],
};

export const SUNCADIA: HouseConfig = {
  id: 'suncadia',
  name: 'Suncadia',
  path: '/suncadia',
  thermostats: [
    { id: 'upstairs', name: 'Upstairs', entityId: 'climate.upstairs_upstairs' },
    { id: 'downstairs', name: 'Downstairs', entityId: 'climate.downstairs_downstairs' },
  ],
  cameras: [
    {
      id: 'front-yard',
      name: 'Front Yard',
      entityId: 'camera.front_yard_front_yard_camera',
      motionEntityId: 'event.front_yard_front_yard_camera_motion',
    },
    {
      id: 'inside',
      name: 'Inside',
      entityId: 'camera.downstairs_suncadia_inside',
      motionEntityId: 'event.downstairs_suncadia_inside_motion',
    },
  ],
  rooms: [],
};

export const HOUSES: HouseConfig[] = [SEATTLE, SUNCADIA];

export const TRANE_HOLD_SWITCH = 'switch.thermostat_1_nativezone_thermostat_1_nativezone_hold';
export const TRANE_HUMIDITY = 'sensor.thermostat_1_humidity';
export const TRANE_OUTDOOR_TEMP = 'sensor.thermostat_1_outdoor_temperature';

export const CHARGEPOINT = {
  state: 'sensor.cp_home_0c2ca8_cph50_charger_state',
  cable: 'sensor.cp_home_0c2ca8_cph50_charging_cable',
  power: 'sensor.cp_home_0c2ca8_cph50_power_output',
  energy: 'sensor.cp_home_0c2ca8_cph50_energy_output',
};

export const SENSE = {
  power: 'sensor.sense_869138_energy',
  production: 'sensor.sense_869138_production',
  dailyEnergy: 'sensor.sense_869138_daily_energy',
  hotTubPower: 'sensor.hot_tub_power_2',
};

/** Basement devices summarized on the Seattle / houses cards. */
export const BASEMENT_SUMMARY_ENTITIES = ['media_player.epson_5050ub', 'media_player.rx_v6a_bf8066', 'light.h6046'];
