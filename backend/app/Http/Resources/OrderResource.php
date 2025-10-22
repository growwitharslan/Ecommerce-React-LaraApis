<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'           => $this->id,
            'user_id'      => $this->user_id,
            'total_amount' => (float) $this->total_amount,
            'status'       => $this->status,
            // 👇 relation ka sahi naam use karo: 'items'
            'items'        => OrderItemResource::collection(
                $this->whenLoaded('items')
            ),
            // nested user (jab load ho)
            'user'         => new UserResource($this->whenLoaded('user')),
            'created_at'   => $this->created_at?->toISOString(),
        ];
    }
}
