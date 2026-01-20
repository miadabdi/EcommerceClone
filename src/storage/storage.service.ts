import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import { SupabaseService } from '../supabase';

type SupabaseClientType = ReturnType<typeof createClient>;

export interface UploadResult {
  path: string;
  publicUrl: string;
}

@Injectable()
export class StorageService {
  private supabase: SupabaseClientType;
  private bucket: string;

  constructor(
    private configService: ConfigService,
    private supabaseService: SupabaseService,
  ) {
    this.bucket =
      this.configService.get<string>('supabase.storageBucket') || 'products';
    this.supabase = this.supabaseService.getServiceRoleClient();
  }

  /**
   * Upload a product image to Supabase Storage
   */
  async uploadProductImage(
    file: Buffer,
    productId: number,
    filename: string,
    contentType: string = 'image/jpeg',
  ): Promise<UploadResult> {
    const path = `products/${productId}/${Date.now()}_${filename}`;

    const { data, error } = await this.supabase.storage
      .from(this.bucket)
      .upload(path, file, {
        contentType,
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      throw new BadRequestException(`Failed to upload image: ${error.message}`);
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = this.supabase.storage.from(this.bucket).getPublicUrl(data.path);

    return {
      path: data.path,
      publicUrl,
    };
  }

  /**
   * Delete an image from Supabase Storage
   */
  async deleteImage(path: string): Promise<void> {
    const { error } = await this.supabase.storage
      .from(this.bucket)
      .remove([path]);

    if (error) {
      throw new BadRequestException(`Failed to delete image: ${error.message}`);
    }
  }

  /**
   * Get public URL for an existing image
   */
  getPublicUrl(path: string): string {
    const {
      data: { publicUrl },
    } = this.supabase.storage.from(this.bucket).getPublicUrl(path);

    return publicUrl;
  }

  /**
   * List all images for a product
   */
  async listProductImages(productId: number): Promise<string[]> {
    const { data, error } = await this.supabase.storage
      .from(this.bucket)
      .list(`products/${productId}`);

    if (error) {
      throw new BadRequestException(`Failed to list images: ${error.message}`);
    }

    return (
      data?.map((file) =>
        this.getPublicUrl(`products/${productId}/${file.name}`),
      ) || []
    );
  }
}
