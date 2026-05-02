import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, ActivityIndicator, RefreshControl, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import expenseReportApiClient from '../api/expenseReportApiClient';

export default function InventoryExpenseReportsScreen({ navigation }) {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [uploading, setUploading] = useState(false);

    const fetchReports = async (isRefreshing = false) => {
        try {
            if (isRefreshing) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }
            
            const response = await expenseReportApiClient.get('/');
            setReports(response.data.data || []);
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch expense reports');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        fetchReports(true);
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchReports();
        }, [])
    );

    const handlePickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['image/*', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
                copyToCacheDirectory: true
            });

            if (result.canceled) return;

            const file = result.assets[0];
            
            // Check file size (optional, e.g., 10MB limit)
            if (file.size > 10 * 1024 * 1024) {
                Alert.alert('File too large', 'Please select a file smaller than 10MB');
                return;
            }

            handleUpload(file);
        } catch (error) {
            Alert.alert('Error', 'Failed to pick document');
        }
    };

    const handleUpload = async (file) => {
        setUploading(true);
        try {
            const formData = new FormData();
            
            // React Native FormData requires an object with uri, name, and type
            formData.append('report', {
                uri: file.uri,
                name: file.name,
                type: file.mimeType || 'application/octet-stream'
            });

            await expenseReportApiClient.post('/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            Alert.alert('Success', 'Report uploaded successfully');
            fetchReports();
        } catch (error) {
            console.error('Upload error:', error.response?.data || error.message);
            Alert.alert('Upload Failed', error.response?.data?.message || 'Failed to upload report');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = (report) => {
        Alert.alert('Delete Report', 'Are you sure you want to delete this report? This will also remove the file from the server.', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await expenseReportApiClient.delete(`/${report._id}`);
                        fetchReports();
                    } catch (error) {
                        Alert.alert('Error', error.response?.data?.message || 'Failed to delete report');
                    }
                }
            }
        ]);
    };

    const handleViewReport = async (reportUrl) => {
        try {
            const canOpen = await Linking.canOpenURL(reportUrl);
            if (canOpen) {
                await Linking.openURL(reportUrl);
            } else {
                Alert.alert('Error', 'Cannot open this URL');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to open report');
        }
    };

    const handleShareReport = async (reportUrl) => {
        try {
            const isAvailable = await Sharing.isAvailableAsync();
            if (!isAvailable) {
                Alert.alert('Error', 'Sharing is not available on this device');
                return;
            }

            const filename = reportUrl.split('/').pop();
            const fileUri = FileSystem.cacheDirectory + filename;
            
            const downloadRes = await FileSystem.downloadAsync(reportUrl, fileUri);
            
            if (downloadRes.status === 200) {
                await Sharing.shareAsync(downloadRes.uri);
            } else {
                Alert.alert('Error', 'Failed to download file for sharing');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to share report');
        }
    };

    const renderHeader = () => (
        <View style={styles.headerSection}>
            <View style={styles.navRow}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Expense Reports</Text>
                <TouchableOpacity 
                    style={[styles.addBtn, uploading && styles.disabledBtn]} 
                    onPress={handlePickDocument}
                    disabled={uploading}
                >
                    <Text style={styles.addBtnText}>{uploading ? '...' : '+ Upload'}</Text>
                </TouchableOpacity>
            </View>
            <Text style={styles.subtitle}>Manage your uploaded receipts and documents</Text>
        </View>
    );

    const getFileIcon = (url) => {
        const ext = url.split('.').pop().toLowerCase();
        if (['jpg', 'jpeg', 'png'].includes(ext)) return '🖼️';
        if (ext === 'pdf') return '📕';
        if (['doc', 'docx'].includes(ext)) return '📘';
        return '📄';
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {loading && reports.length === 0 ? (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" color="#2563eb" />
                    </View>
                ) : (
                    <FlatList
                        data={reports}
                        keyExtractor={(item) => item._id}
                        ListHeaderComponent={renderHeader}
                        contentContainerStyle={{ paddingBottom: 30 }}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor="#2563eb"
                                colors={["#2563eb"]}
                            />
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>No reports uploaded yet.</Text>
                            </View>
                        }
                        renderItem={({ item }) => (
                            <View style={styles.card}>
                                <View style={styles.cardRow}>
                                    <View style={styles.fileInfo}>
                                        <Text style={styles.fileIcon}>{getFileIcon(item.reportUrl)}</Text>
                                        <View>
                                            <Text style={styles.fileName} numberOfLines={1}>
                                                {item.reportUrl.split('/').pop()}
                                            </Text>
                                            <Text style={styles.dateText}>
                                                {new Date(item.createdAt).toLocaleDateString()} at {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.actions}>
                                        <TouchableOpacity style={styles.actionBtn} onPress={() => handleViewReport(item.reportUrl)}>
                                            <Text style={styles.viewLink}>View</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.actionBtn} onPress={() => handleShareReport(item.reportUrl)}>
                                            <Text style={styles.shareLink}>Share</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item)}>
                                            <Text style={styles.deleteLink}>Delete</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        )}
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0B0B0F'
    },
    container: {
        flex: 1,
        backgroundColor: '#0B0B0F',
        paddingHorizontal: 16,
        paddingTop: 8
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    headerSection: {
        marginBottom: 20
    },
    navRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8
    },
    backText: {
        color: '#9ca3af',
        fontSize: 14
    },
    title: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700'
    },
    subtitle: {
        color: '#6b7280',
        fontSize: 13
    },
    addBtn: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8
    },
    disabledBtn: {
        backgroundColor: '#1d4ed8',
        opacity: 0.6
    },
    addBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 13
    },
    card: {
        backgroundColor: '#1E1E24',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2a2a35',
        marginBottom: 12
    },
    cardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    fileInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 10
    },
    fileIcon: {
        fontSize: 24,
        marginRight: 12
    },
    fileName: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        maxWidth: 150
    },
    dateText: {
        color: '#6b7280',
        fontSize: 11,
        marginTop: 2
    },
    actions: {
        flexDirection: 'row',
        gap: 12
    },
    actionBtn: {
        paddingVertical: 4
    },
    viewLink: {
        color: '#60a5fa',
        fontSize: 13,
        fontWeight: '600'
    },
    shareLink: {
        color: '#10b981',
        fontSize: 13,
        fontWeight: '600'
    },
    deleteLink: {
        color: '#f87171',
        fontSize: 13,
        fontWeight: '600'
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center'
    },
    emptyText: {
        color: '#4b5563',
        fontSize: 16
    }
});
