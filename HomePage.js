import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  ActivityIndicator, 
  RefreshControl,
  TouchableOpacity 
} from 'react-native';
import { db } from './config';

export default function HomePage() {
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Listener em tempo real na coleção 'detections'
    const unsubscribe = db.collection('detections')
      .orderBy('timestamp', 'desc')
      .onSnapshot(async (snapshot) => {
        const detectionsData = [];
        
        for (const doc of snapshot.docs) {
          const data = doc.data();
          let locationAddress = 'Localização não disponível';
          
          // Verificar se existe location com latitude e longitude
          if (data.location && data.location.latitude && data.location.longitude) {
            try {
              const lat = data.location.latitude;
              const lon = data.location.longitude;
              
              // Converter coordenadas em endereço usando Nominatim
              const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`,
                {
                  headers: {
                    'User-Agent': 'VisionCashApp/1.0'
                  }
                }
              );
              const locationData = await response.json();
              
              if (locationData.address) {
                const addr = locationData.address;
                const parts = [];
                
                if (addr.road || addr.street) parts.push(addr.road || addr.street);
                if (addr.suburb || addr.neighbourhood) parts.push(addr.suburb || addr.neighbourhood);
                if (addr.city || addr.town || addr.village) parts.push(addr.city || addr.town || addr.village);
                if (addr.state) parts.push(addr.state);
                
                locationAddress = parts.join(', ') || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
              } else {
                locationAddress = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
              }
            } catch (error) {
              console.error('Erro ao converter coordenadas:', error);
              locationAddress = `${data.location.latitude.toFixed(4)}, ${data.location.longitude.toFixed(4)}`;
            }
          }
          
          detectionsData.push({
            id: doc.id,
            ...data,
            locationAddress
          });
        }
        
        setDetections(detectionsData);
        setLoading(false);
        setRefreshing(false);
      }, (error) => {
        console.error('Erro ao buscar detecções:', error);
        setLoading(false);
        setRefreshing(false);
      });

    return () => unsubscribe();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Data não disponível';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }) + ' às ' + date.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (error) {
      return 'Data inválida';
    }
  };

  const formatConfidence = (confidence) => {
    if (!confidence) return 'N/A';
    return `${confidence.toFixed(1)}%`;
  };

  const renderDetection = ({ item }) => (
    <View style={styles.detectionCard}>
      {/* Cabeçalho do card */}
      <View style={styles.cardHeader}>
      
        <Text style={styles.noteText}>{item.noteName || 'Nota não identificada'}</Text>
      </View>

      {/* Data e hora */}
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Data/Hora:</Text>
        <Text style={styles.infoValue}>{formatDate(item.timestamp)}</Text>
      </View>

      {/* Localização */}
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Local:</Text>
        <Text style={styles.infoValue} numberOfLines={2}>
          {item.locationAddress}
        </Text>
      </View>
     
      {/* Informações do dispositivo */}
      {item.deviceInfo && (
        <TouchableOpacity 
          style={styles.deviceInfo}
          activeOpacity={0.7}
        >
          <Text style={styles.deviceLabel}>📱 Dispositivo</Text>
          <Text style={styles.deviceText} numberOfLines={1}>
            {item.deviceInfo.language || 'N/A'} • Acc: {item.location?.accuracy || 'N/A'}m
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>V$</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>Vision Cash</Text>
            <Text style={styles.headerSubtitle}>Histórico de Detecções</Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Contador de detecções */}
        {!loading && (
          <View style={styles.counterContainer}>
            <Text style={styles.counterText}>
              {detections.length} {detections.length === 1 ? 'detecção' : 'detecções'} registrada{detections.length === 1 ? '' : 's'}
            </Text>
          </View>
        )}
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00ff00" />
            <Text style={styles.loadingText}>Carregando detecções...</Text>
          </View>
        ) : detections.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>Nenhuma detecção encontrada</Text>
            <Text style={styles.emptySubtext}>
              As detecções aparecerão aqui automaticamente
            </Text>
          </View>
        ) : (
          <FlatList
            data={detections}
            renderItem={renderDetection}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#00ff00']}
                tintColor="#00ff00"
              />
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    backgroundColor: '#000',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#00ff00',
    shadowColor: '#00ff00',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: '#00ff00',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    shadowColor: '#00ff00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 10,
  },
  logoText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#000',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00ff00',
    textShadowColor: '#00ff00',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#00ff00',
    opacity: 0.7,
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  counterContainer: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  counterText: {
    color: '#00ff00',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#00ff00',
    marginTop: 15,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 70,
    marginBottom: 20,
  },
  emptyText: {
    color: '#00ff00',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  detectionCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 15,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1.5,
    borderColor: '#00ff00',
    shadowColor: '#00ff00',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  confidenceBadge: {
    backgroundColor: '#00ff00',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 12,
  },
  confidenceText: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold',
  },
  noteText: {
    color: '#00ff00',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  infoLabel: {
    color: '#888',
    fontSize: 14,
    width: 100,
    fontWeight: '600',
  },
  infoValue: {
    color: '#fff',
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  coordsRow: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  coordsText: {
    color: '#666',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  deviceInfo: {
    marginTop: 10,
    backgroundColor: '#0a0a0a',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#222',
  },
  deviceLabel: {
    color: '#00ff00',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  deviceText: {
    color: '#888',
    fontSize: 11,
  },
});