
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entitis/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) { }

  // Obtener todos los productos
  findAll() {
    return this.productRepository.find();
  }

  // Obtener un producto por ID
  async findOne(id: number) {
    const product = await this.productRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    return product;
  }

  // Crear un producto
  create(data: Partial<Product>) {
    const product = this.productRepository.create(data);
    return this.productRepository.save(product);
  }

  // Actualizar un producto
  async update(id: number, data: Partial<Product>) {
    const product = await this.findOne(id);
    Object.assign(product, data);

    return this.productRepository.save(product);
  }

  // Eliminar un producto
  async remove(id: number) {
    const product = await this.findOne(id);
    await this.productRepository.remove(product);

    return { message: 'Producto eliminado correctamente' };
  }
}
