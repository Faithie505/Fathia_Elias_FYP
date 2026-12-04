import React, { useState, useEffect } from 'react'; 
import { StyleSheet, Text, View, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import * as Location from 'expo-location';

export default function App() {
  //storing the sensor readings in  variables
  const [accelData, setAccelData] = useState({ x: 0, y: 0, z: 0 });
  const [gyroData, setGyroData] = useState({ x: 0, y: 0, z: 0 });
  const [locationData, setLocationData] = useState<Location.LocationObjectCoords | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null); //error msg if location permission is'nt given

  useEffect(() => {
    //sends readings for both accelerometer and gyroscope every 500 milliseconds
    Accelerometer.setUpdateInterval(500);
    Gyroscope.setUpdateInterval(500);

    const accelSub = Accelerometer.addListener(setAccelData);
    const gyroSub = Gyroscope.addListener(setGyroData);

    //  requesting gps permission and getting the location data
    let locationSub: Location.LocationSubscription | null = null;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Permission to access location was denied');
        return;
      }

      locationSub = await Location.watchPositionAsync(//starts trcaking gps location and updates the location data with new coordinates
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 1,
        },
        (loc) => {
          setLocationData(loc.coords);
        }
      );
    })();

    // turns off senosor readings and gps tracking when phone screen turns off or phone is unmounted
    return () => {
      accelSub.remove();
      gyroSub.remove();
      if (locationSub) {
        locationSub.remove();
      }
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* shows the header at the top */}
      <View style={styles.header}>
        <Text style={styles.title}>FYP Application</Text>
      </View>

      {/* displaying the sensor data on screen in cards*/}
      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Accelerometer</Text>
          <Text style={styles.dataText}>
            {/* rounds sensor d=readings to 3 decimal places */}
            X: {accelData.x.toFixed(3)} | Y: {accelData.y.toFixed(3)} | Z: {accelData.z.toFixed(3)}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Gyroscope</Text>
          <Text style={styles.dataText}>
            X: {gyroData.x.toFixed(3)} | Y: {gyroData.y.toFixed(3)} | Z: {gyroData.z.toFixed(3)}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>GPS Coordinates</Text>
          {locationError ? (
            <Text style={styles.errorText}>{locationError}</Text>
          ) : locationData ? (
            <Text style={styles.dataText}>
              Lat: {locationData.latitude.toFixed(5)} | Lon: {locationData.longitude.toFixed(5)}
            </Text>
          ) : (
            <Text style={styles.dataText}>Waiting for GPS signal...</Text>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: StatusBar.currentHeight || 20,
  },
  header: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111111',
  },
  content: {
    padding: 20,
    gap: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333333',
  },
  dataText: {
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    color: '#444444',
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 14,
  },
});