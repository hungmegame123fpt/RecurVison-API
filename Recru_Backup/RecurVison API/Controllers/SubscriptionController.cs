using BusinessObject.DTO.Payment;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Net.payOS;
using Net.payOS.Types;
using Repository.Interface;
using Service;
using Service.Interface;
using System.Security.Claims;
using Microsoft.Extensions.Configuration;

namespace RecurVison_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SubscriptionController : ControllerBase
    {
        private readonly ISubscriptionPaymentService _subscriptionService;
        private readonly IUnitOfWork _unitOfWork;
        private readonly PayOS _payOS;
        private readonly IConfiguration _configuration;

        public SubscriptionController(
            ISubscriptionPaymentService subscriptionService,
            IUnitOfWork unitOfWork,
            PayOS payOS,
            IConfiguration configuration)
        {
            _subscriptionService = subscriptionService;
            _unitOfWork = unitOfWork;
            _payOS = payOS;
            _configuration = configuration;
        }

        [HttpPost("create-payment")]
        [Authorize]
        public async Task<IActionResult> CreateSubscriptionPayment(int planId)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                return Unauthorized("User ID not found in claims.");
            var user = await _unitOfWork.UserRepository.GetByIdAsync(userId);
            var plan = await _unitOfWork.SubscriptionPlanRepository.GetByIdAsync(planId);
            var request = new CreatePaymentLinkRequest
            {
                PlanId = planId,
                UserId = userId,
                Description = "",
                ReturnUrl = $"{_configuration["Payments:FrontendBaseUrl"]?.TrimEnd('/')}/user/pricing",
                CancelUrl = $"{_configuration["Payments:FrontendBaseUrl"]?.TrimEnd('/')}/user/pricing",
            };
            var result = await _subscriptionService.CreateSubscriptionPaymentAsync(request);

            if (result.Success)
            {
                return Ok(result);
            }

            return BadRequest(result);
        }

        [HttpPost("webhook")]
        [AllowAnonymous]
        public async Task<IActionResult> PaymentWebhook([FromBody] WebhookType body)
        {
            try
            {
                // Verify webhook data
                WebhookData data = _payOS.verifyPaymentWebhookData(body);

                var webhookRequest = new PaymentWebhookRequest
                {
                    OrderCode = data.orderCode,
                    Status = data.code == "00" ? "PAID" : "CANCELLED",
                    Amount = data.amount,
                    Description = data.description
                };

                var processed = await _subscriptionService.ProcessPaymentWebhookAsync(webhookRequest);

                return Ok(new { success = processed });
            }
            catch (Exception ex)
            {
                return Ok(new { success = false, error = ex.Message });
            }
        }

        [HttpGet("user/active")]
        [Authorize]
        public async Task<IActionResult> GetUserActiveSubscription()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                return Unauthorized("User ID not found in claims.");
            var subscription = await _subscriptionService.GetUserActiveSubscriptionAsync(userId);

            if (subscription == null)
            {
                return NotFound("No active subscription found");
            }

            return Ok(subscription);
        }

        [HttpGet("user/history")]
        [Authorize]
        public async Task<IActionResult> GetUserSubscriptionHistory()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                return Unauthorized("User ID not found in claims.");
            var subscriptions = await _subscriptionService.GetUserActiveSubscriptionAsync(userId);
            return Ok(subscriptions);
        }

        [HttpPost("{subscriptionId}/cancel")]
        [Authorize]
        public async Task<IActionResult> CancelSubscription(int subscriptionId)
        {
            var accessResult = await CheckSubscriptionAccessAsync(subscriptionId);
            if (accessResult != null)
                return accessResult;

            var result = await _subscriptionService.CancelSubscriptionAsync(subscriptionId);

            if (result)
            {
                return Ok(new { message = "Subscription cancelled successfully" });
            }

            return BadRequest(new { message = "Failed to cancel subscription" });
        }

        [HttpPost("{subscriptionId}/renew")]
        [Authorize]
        public async Task<IActionResult> RenewSubscription(int subscriptionId)
        {
            var accessResult = await CheckSubscriptionAccessAsync(subscriptionId);
            if (accessResult != null)
                return accessResult;

            var result = await _subscriptionService.RenewSubscriptionAsync(subscriptionId);

            if (result)
            {
                return Ok(new { message = "Subscription renewed successfully" });
            }

            return BadRequest(new { message = "Failed to renew subscription" });
        }

        [HttpGet("plans")]
        [AllowAnonymous]
        public async Task<IActionResult> GetActiveSubscriptionPlans()
        {
            var plans = await _unitOfWork.SubscriptionPlanRepository.GetActivePlansAsync();
            return Ok(plans);
        }

        [HttpGet("plans/{planId}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetSubscriptionPlan(int planId)
        {
            var plan = await _unitOfWork.SubscriptionPlanRepository.GetByIdAsync(planId);

            if (plan == null)
            {
                return NotFound("Subscription plan not found");
            }

            return Ok(plan);
        }

        [HttpGet("plans/search")]
        [AllowAnonymous]
        public async Task<IActionResult> SearchSubscriptionPlans([FromQuery] string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
            {
                return BadRequest("Search term is required");
            }

            var plans = await _unitOfWork.SubscriptionPlanRepository.SearchPlansAsync(searchTerm);
            return Ok(plans);
        }

        [HttpGet("expiring")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetExpiringSubscriptions([FromQuery] int days = 7)
        {
            var subscriptions = await _subscriptionService.GetExpiringSubscriptionsAsync(days);
            return Ok(subscriptions);
        }

        private async Task<IActionResult?> CheckSubscriptionAccessAsync(int subscriptionId)
        {
            var subscription = await _unitOfWork.UserSubscriptionRepository.GetByIdAsync(subscriptionId);
            if (subscription == null)
                return NotFound();

            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (User.IsInRole("Admin") ||
                (int.TryParse(userIdClaim, out var userId) && subscription.UserId == userId))
            {
                return null;
            }

            return Forbid();
        }
    }
}
