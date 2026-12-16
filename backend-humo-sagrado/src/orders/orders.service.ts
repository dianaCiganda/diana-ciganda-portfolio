
import {
    Injectable,
    BadRequestException,
    NotFoundException,
    Logger,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { Product } from '../products/entitis/product.entity';

type CreateOrderItem = {
    productId: number;
    quantity: number;
};

type CreateOrderData = {
    customerName: string;
    email: string;
    phone: string;
    address: string;
    items: CreateOrderItem[];
};

@Injectable()
export class OrdersService {
    private readonly logger = new Logger(OrdersService.name);

    constructor(
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,

        @InjectRepository(OrderItem)
        private readonly orderItemRepository: Repository<OrderItem>,

        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,

        private readonly configService: ConfigService,
    ) {}

    async create(data: CreateOrderData) {
        if (
            !data.customerName?.trim() ||
            !data.email?.trim() ||
            !data.phone?.trim() ||
            !data.address?.trim()
        ) {
            throw new BadRequestException(
                'Todos los datos del cliente son obligatorios',
            );
        }

        if (!Array.isArray(data.items) || data.items.length === 0) {
            throw new BadRequestException(
                'El pedido debe contener al menos un producto',
            );
        }

        const orderItems: OrderItem[] = [];
        let total = 0;

        for (const item of data.items) {
            if (
                !Number.isInteger(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                throw new BadRequestException(
                    'Producto o cantidad inválidos',
                );
            }

            const product = await this.productRepository.findOneBy({
                id: item.productId,
            });

            if (!product || !product.available) {
                throw new NotFoundException(
                    `Producto ${item.productId} no disponible`,
                );
            }

            const unitPrice = Number(product.price);
            const subtotal = unitPrice * item.quantity;

            total += subtotal;

            const orderItem = this.orderItemRepository.create({
                productId: product.id,
                productName: product.name,
                unitPrice,
                quantity: item.quantity,
                subtotal,
            });

            orderItems.push(orderItem);
        }

        const order = this.orderRepository.create({
            customerName: data.customerName.trim(),
            email: data.email.trim(),
            phone: data.phone.trim(),
            address: data.address.trim(),
            status: 'pending',
            total,
            items: orderItems,
        });

        // Primero guardamos el pedido en la base de datos.
        const savedOrder = await this.orderRepository.save(order);

        // Después intentamos enviar el correo.
        try {
            await this.sendOrderEmail(savedOrder, orderItems);
        } catch (error) {
            this.logger.error(
                'El pedido se guardó, pero no se pudo enviar el correo.',
                error instanceof Error ? error.stack : String(error),
            );
        }

        return savedOrder;
    }

    private async sendOrderEmail(
        order: Order,
        items: OrderItem[],
    ) {
        const host = this.configService.get<string>('SMTP_HOST');
        const port = Number(
            this.configService.get<string>('SMTP_PORT') || 465,
        );
        const user = this.configService.get<string>('SMTP_USER');
        const pass = this.configService.get<string>('SMTP_PASS');

        const recipient =
            this.configService.get<string>('ORDERS_EMAIL') ||
            'dianaciganda@gmail.com';

        if (!host || !user || !pass) {
            throw new Error('Falta configurar el servicio SMTP.');
        }

        const transporter = nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: {
                user,
                pass,
            },
        });

        const itemsText = items
            .map(
                (item) =>
                    `${item.productName} - Cantidad: ${item.quantity} - Subtotal: $${Number(item.subtotal).toFixed(2)}`,
            )
            .join('\n');

        await transporter.sendMail({
            from: `"Humo Sagrado" <${user}>`,
            to: recipient,
            subject: `Nuevo pedido de Humo Sagrado #${order.id}`,
            text: `
¡Tenés un nuevo pedido!

PEDIDO N.º ${order.id}

CLIENTE:
Nombre: ${order.customerName}
Email: ${order.email}
Teléfono: ${order.phone}
Dirección: ${order.address}

PRODUCTOS:
${itemsText}

TOTAL: $${Number(order.total).toFixed(2)}

Estado: Pendiente
            `,
        });
    }

    findAll() {
        return this.orderRepository.find({
            relations: {
                items: true,
            },
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(id: number) {
        const order = await this.orderRepository.findOne({
            where: { id },
            relations: {
                items: true,
            },
        });

        if (!order) {
            throw new NotFoundException('Pedido no encontrado');
        }

        return order;
    }
}
