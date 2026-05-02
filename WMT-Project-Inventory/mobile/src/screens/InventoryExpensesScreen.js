import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import expenseApiClient from '../api/expenseApiClient';
import InventoryExpenseModal from '../components/inventory/InventoryExpenseModal';

export default function InventoryExpensesScreen({ navigation }) {
    const [expenses, setExpenses] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);

    const fetchData = async (isRefreshing = false) => {
        try {
            if (isRefreshing) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }
            
            const [expensesRes, statsRes] = await Promise.all([
                expenseApiClient.get('/'),
                expenseApiClient.get('/dashboard/stats')
            ]);
            setExpenses(expensesRes.data.data || []);
            setStats(statsRes.data.data || null);
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch expenses');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        fetchData(true);
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    const handleDelete = (expense) => {
        Alert.alert('Delete Expense', `Are you sure you want to delete the expense for ${expense.expenseMonth}?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await expenseApiClient.delete(`/${expense._id}`);
                        fetchData();
                    } catch (error) {
                        Alert.alert('Error', error.response?.data?.message || 'Failed to delete expense');
                    }
                }
            }
        ]);
    };

    const renderHeader = () => (
        <View style={styles.headerSection}>
            <View style={styles.navRow}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Expense Management</Text>
                <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
                    <Text style={styles.addBtnText}>+ Add</Text>
                </TouchableOpacity>
            </View>

            {stats && (
                <View style={styles.statsCard}>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Total Expenses</Text>
                        <Text style={styles.statValue}>LKR {Number(stats.totalAmount || 0).toLocaleString()}</Text>
                    </View>
                    <View style={[styles.statItem, styles.statBorder]}>
                        <Text style={styles.statLabel}>Current Month</Text>
                        <Text style={styles.statValue}>LKR {Number(stats.currentMonthAmount || 0).toLocaleString()}</Text>
                    </View>
                </View>
            )}
            
            <Text style={styles.sectionTitle}>Monthly Records</Text>
        </View>
    );

    const renderItem = ({ item }) => {
        const amount = item.amount?.$numberDecimal ? Number(item.amount.$numberDecimal) : Number(item.amount || 0);
        
        return (
            <View style={styles.card}>
                <View style={styles.cardRow}>
                    <View>
                        <Text style={styles.monthText}>{item.expenseMonth}</Text>
                        <Text style={styles.amountText}>LKR {amount.toLocaleString()}</Text>
                    </View>
                    <View style={styles.actions}>
                        <TouchableOpacity 
                            style={styles.actionBtn} 
                            onPress={() => { setEditingExpense(item); setShowModal(true); }}
                        >
                            <Text style={styles.editLink}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={styles.actionBtn} 
                            onPress={() => handleDelete(item)}
                        >
                            <Text style={styles.deleteLink}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                {item.description ? (
                    <Text style={styles.descText} numberOfLines={2}>{item.description}</Text>
                ) : null}
                <Text style={styles.dateText}>Created: {new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {loading && expenses.length === 0 ? (
                    <View style={styles.center}>
                        <ActivityIndicator size="large" color="#2563eb" />
                    </View>
                ) : (
                    <FlatList
                        data={expenses}
                        keyExtractor={(item) => item._id}
                        ListHeaderComponent={renderHeader}
                        renderItem={renderItem}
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
                                <Text style={styles.emptyText}>No expenses recorded yet.</Text>
                            </View>
                        }
                    />
                )}

                <InventoryExpenseModal
                    visible={showModal}
                    expense={editingExpense}
                    onClose={() => { setShowModal(false); setEditingExpense(null); }}
                    onSaved={() => {
                        setShowModal(false);
                        setEditingExpense(null);
                        fetchData();
                    }}
                />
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
        marginBottom: 16
    },
    navRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20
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
    addBtn: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8
    },
    addBtnText: {
        color: '#fff',
        fontWeight: '700'
    },
    statsCard: {
        backgroundColor: '#1E1E24',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: '#2a2a35',
        marginBottom: 20
    },
    statItem: {
        flex: 1,
        alignItems: 'center'
    },
    statBorder: {
        borderLeftWidth: 1,
        borderLeftColor: '#2a2a35'
    },
    statLabel: {
        color: '#9ca3af',
        fontSize: 12,
        marginBottom: 4
    },
    statValue: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700'
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12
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
        alignItems: 'flex-start'
    },
    monthText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase'
    },
    amountText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '800',
        marginTop: 2
    },
    actions: {
        flexDirection: 'row',
        gap: 12
    },
    actionBtn: {
        paddingVertical: 4
    },
    editLink: {
        color: '#60a5fa',
        fontSize: 13,
        fontWeight: '600'
    },
    deleteLink: {
        color: '#f87171',
        fontSize: 13,
        fontWeight: '600'
    },
    descText: {
        color: '#d1d5db',
        fontSize: 14,
        marginTop: 8,
        lineHeight: 20
    },
    dateText: {
        color: '#6b7280',
        fontSize: 11,
        marginTop: 10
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
