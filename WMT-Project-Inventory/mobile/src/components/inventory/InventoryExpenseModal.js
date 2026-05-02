import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import expenseApiClient from '../../api/expenseApiClient';

const InventoryExpenseModal = ({ visible, expense, onClose, onSaved }) => {
    const [formData, setFormData] = useState({
        amount: '',
        expenseMonth: '',
        description: ''
    });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (expense) {
            const amountValue = expense.amount?.$numberDecimal || expense.amount;
            setFormData({
                amount: String(amountValue ?? ''),
                expenseMonth: expense.expenseMonth || '',
                description: expense.description || ''
            });
        } else {
            // Default to current month
            const now = new Date();
            const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            setFormData({
                amount: '',
                expenseMonth: currentMonth,
                description: ''
            });
        }
        setError(null);
    }, [expense, visible]);

    const handleSave = async () => {
        if (!formData.amount || isNaN(formData.amount) || Number(formData.amount) <= 0) {
            setError('Valid amount is required.');
            return;
        }
        if (!/^\d{4}-\d{2}$/.test(formData.expenseMonth)) {
            setError('Month must be in YYYY-MM format.');
            return;
        }

        setLoading(true);
        setError(null);

        const payload = {
            amount: Number(formData.amount),
            expenseMonth: formData.expenseMonth.trim(),
            description: formData.description.trim()
        };

        try {
            if (expense) {
                await expenseApiClient.put(`/${expense._id}`, payload);
            } else {
                await expenseApiClient.post('/', payload);
            }
            onSaved();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save expense');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.card}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{expense ? 'Edit Expense' : 'Add Expense'}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.close}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
                        <Text style={styles.label}>Amount (LKR)</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            placeholder="e.g. 5000"
                            placeholderTextColor="#6b7280"
                            value={formData.amount}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, amount: value }))}
                        />

                        <Text style={styles.label}>Month (YYYY-MM)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. 2026-03"
                            placeholderTextColor="#6b7280"
                            value={formData.expenseMonth}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, expenseMonth: value }))}
                        />

                        <Text style={styles.label}>Description (Optional)</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            multiline
                            numberOfLines={3}
                            placeholder="Add notes about this expense..."
                            placeholderTextColor="#6b7280"
                            value={formData.description}
                            onChangeText={(value) => setFormData((prev) => ({ ...prev, description: value }))}
                        />
                    </ScrollView>

                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.secondaryBtn} onPress={onClose}>
                            <Text style={styles.secondaryText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.primaryBtn} onPress={handleSave} disabled={loading}>
                            <Text style={styles.primaryText}>{loading ? 'Saving...' : 'Save Expense'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.65)',
        justifyContent: 'center',
        padding: 16
    },
    card: {
        backgroundColor: '#1E1E24',
        borderRadius: 16,
        padding: 16,
        maxHeight: '80%'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8
    },
    title: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700'
    },
    close: {
        color: '#9ca3af',
        fontSize: 20
    },
    label: {
        color: '#a3a3b2',
        marginTop: 10,
        marginBottom: 6,
        fontSize: 12
    },
    input: {
        backgroundColor: '#2A2A35',
        color: '#fff',
        borderRadius: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: '#3a3a4a'
    },
    textArea: {
        height: 100
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 14
    },
    secondaryBtn: {
        flex: 1,
        backgroundColor: '#2a2a35',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center'
    },
    secondaryText: {
        color: '#e5e7eb',
        fontWeight: '600'
    },
    primaryBtn: {
        flex: 1,
        backgroundColor: '#2563eb',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center'
    },
    primaryText: {
        color: '#fff',
        fontWeight: '700'
    },
    errorText: {
        color: '#f87171',
        marginBottom: 6
    }
});

export default InventoryExpenseModal;
