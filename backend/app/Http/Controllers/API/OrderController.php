<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Http\Resources\UserResource;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Stripe\PaymentIntent;
use Stripe\Stripe;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $user = auth('api')->user();
        if (!$user) {
            return response()->json(['error' => 'User not authenticated'], 401);
        }

        // Eager-load everything needed: user + items + products
        $orders = Order::with(['user', 'items.product'])
            ->where('user_id', $user->id)
            ->latest()
            ->paginate(10);

        // Convert resource collection to array (with meta/links)
        $resource = OrderResource::collection($orders);
        $payload  = $resource->response()->getData(true); // ['data','links','meta']

        return response()->json([
            'success' => true,
            'message' => 'Orders fetched successfully',
            'code'    => 200,
            'data'    => [
                'user'       => new UserResource($user),
                'orders'     => $payload['data'],   // each item shaped by OrderResource (includes user, items, products when loaded)
                'pagination' => [
                    'current_page' => $payload['meta']['current_page'] ?? null,
                    'last_page'    => $payload['meta']['last_page'] ?? null,
                    'per_page'     => $payload['meta']['per_page'] ?? null,
                    'total'        => $payload['meta']['total'] ?? null,
                ],
                'links'      => $payload['links'] ?? null,
            ],
        ], 200);
    }

    public function create_intent(Request $request)
    {
        Stripe::setApiKey(env('STRIPE_SECRET_KEY'));

        try {
            // Create PaymentIntent using automatic_payment_methods only
            $paymentIntent = PaymentIntent::create([
                'amount' => 1000,  // Amount in cents (e.g., $10.00)
                'currency' => 'usd',
                'payment_method' => $request->paymentMethodId,  // Payment method ID
                'automatic_payment_methods' => [
                    'enabled' => true, // Automatically choose the best payment method
                    'allow_redirects' => 'never', // Disable redirects like 3D Secure
                ],
            ]);

            return response()->json([
                'clientSecret' => $paymentIntent->client_secret,
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Stripe PaymentIntent Error: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to create PaymentIntent: ' . $e->getMessage()], 500);
        }
    }

    public function store(Request $request)
    {
        $user = auth('api')->user();
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User not authenticated',
                'code'    => 401,
                'data'    => null
            ], 401);
        }

        // Validate request
        $data = $request->validate([
            'totalAmount'            => ['required', 'numeric', 'min:0'],
            'cartItems'              => ['required', 'array', 'min:1'],
            'cartItems.*.id'         => ['required', 'integer', 'min:1'],
            'cartItems.*.quantity'   => ['required', 'integer', 'min:1'],
            'cartItems.*.price'      => ['required', 'numeric', 'min:0'],
        ]);

        // Server-side total calculation (trust no one 😄)
        $computedTotal = collect($data['cartItems'])->reduce(
            fn($sum, $i) => $sum + ($i['price'] * $i['quantity']),
            0.0
        );

        try {
            $order = DB::transaction(function () use ($user, $data, $computedTotal) {
                $order = Order::create([
                    'user_id'      => $user->id,
                    'total_amount' => $computedTotal,
                    'status'       => 'Completed',
                ]);

                $rows = collect($data['cartItems'])->map(fn($i) => [
                    'product_id' => (int) $i['id'],
                    'quantity'   => (int) $i['quantity'],
                    'price'      => (float) $i['price'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ])->toArray();

                $order->items()->createMany($rows);

                return $order;
            });

            $order->load('items');

            return response()->json([
                'success' => true,
                'message' => 'Order created successfully',
                'code'    => 201,
                'data'    => new OrderResource($order),
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create order',
                'code'    => 500,
                'data'    => null,
                'error'   => $e->getMessage(),
            ], 500);
        }
    }



    // public function store(Request $request)
    // {
    //     // Ensure the user is authenticated before creating an order
    //     $user = auth('api')->user();
    //     if (!$user) {
    //         return response()->json(['error' => 'User not authenticated'], 401);
    //     }

    //     // Create the order
    //     $order = new Order();
    //     $order->user_id = $user->id;  // Store the authenticated user's ID
    //     $order->total_amount = $request->totalAmount;  // The total amount from the frontend
    //     $order->status = 'Completed';  // Set the order status to 'Completed' after payment
    //     $order->save();  // Save the order to the database

    //     // Loop through the cart items and save each one in the order_items table
    //     foreach ($request->cartItems as $item) {
    //         $order->items()->create([
    //             'product_id' => $item['id'],
    //             'quantity' => $item['quantity'],
    //             'price' => $item['price'],
    //         ]);
    //     }

    //     return response()->json([
    //         'message' => 'Order saved successfully',
    //         'data' => new OrderResource($order)->with('OrderItems')
    //     ]);
    // }
}
