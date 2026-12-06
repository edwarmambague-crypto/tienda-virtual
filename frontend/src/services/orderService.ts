import type { CreateOrderInput, Order, OrderStatus } from '../types';
import { api } from './api';

// Solo para decidir qué botones mostrar. La regla REAL la aplica el servidor (responde 409).
const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  pendiente: ['enviado', 'cancelado'],
  enviado: ['entregado'],
  entregado: [],
  cancelado: [],
};

export const getAllowedTransitions = (status: OrderStatus) => allowedTransitions[status];

// El servidor calcula el total, valida el stock y toma el usuario del token
export const createOrder = (input: CreateOrderInput) =>
  api<Order>('/orders', { method: 'POST', body: input });

export const getMyOrders = () => api<Order[]>('/orders/mine');

export const getAllOrders = () => api<Order[]>('/orders');

export const updateOrderStatus = (orderId: number, status: OrderStatus) =>
  api<Order>(`/orders/${orderId}/status`, { method: 'PATCH', body: { status } });