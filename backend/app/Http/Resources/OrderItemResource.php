<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class OrderItemResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'         => $this->id,
            'order_id'   => $this->order_id,
            'product_id' => $this->product_id,
            'quantity'   => (int) $this->quantity,
            'price'      => (float) $this->price,
            'subtotal'   => (float) ($this->price * $this->quantity),
            'product'    => new ProductResource($this->whenLoaded('product')),
        ];
    }
}
