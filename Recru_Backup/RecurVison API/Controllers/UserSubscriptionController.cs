using BusinessObject.DTO.UserSubscription;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Repository.Interface;
using Service.Interface;
using System.Security.Claims;

namespace RecurVison_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UserSubscriptionController : ControllerBase
    {
        private readonly IUserSubscriptionService _service;
        private readonly ILogger<UserSubscriptionController> _logger;
        private readonly IUnitOfWork _unitOfWork;

        public UserSubscriptionController(
            IUserSubscriptionService service,
            ILogger<UserSubscriptionController> logger,
            IUnitOfWork unitOfWork)
        {
            _service = service;
            _logger = logger;
            _unitOfWork = unitOfWork;
        }

        [HttpGet("user/{userId}/active")]
        public async Task<ActionResult<UserSubscriptionDto>> GetUserActiveSubscription(int userId)
        {
            if (!CanAccessUser(userId))
                return Forbid();

            try
            {
                var subscription = await _service.GetUserActiveSubscriptionAsync(userId);
                if (subscription == null)
                    return NotFound($"No active subscription found for user {userId}");

                return Ok(subscription);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting active subscription for user {UserId}", userId);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("user/{userId}/history")]
        public async Task<ActionResult<List<UserSubscriptionDto>>> GetUserSubscriptionHistory(int userId)
        {
            if (!CanAccessUser(userId))
                return Forbid();

            try
            {
                var subscriptions = await _service.GetUserSubscriptionHistoryAsync(userId);
                return Ok(subscriptions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting subscription history for user {UserId}", userId);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("plan/{planId}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserSubscriptionDto>>> GetSubscriptionsByPlan(int planId)
        {
            try
            {
                var subscriptions = await _service.GetSubscriptionsByPlanAsync(planId);
                return Ok(subscriptions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting subscriptions for plan {PlanId}", planId);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("expired")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserSubscriptionDto>>> GetExpiredSubscriptions()
        {
            try
            {
                var subscriptions = await _service.GetExpiredSubscriptionsAsync();
                return Ok(subscriptions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting expired subscriptions");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("expiring/{daysFromNow}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserSubscriptionDto>>> GetExpiringSubscriptions(int daysFromNow)
        {
            try
            {
                if (daysFromNow < 0)
                    return BadRequest("Days from now must be a positive number");

                var subscriptions = await _service.GetExpiringSubscriptionsAsync(daysFromNow);
                return Ok(subscriptions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting expiring subscriptions within {Days} days", daysFromNow);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("auto-renew")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserSubscriptionDto>>> GetAutoRenewSubscriptions()
        {
            try
            {
                var subscriptions = await _service.GetAutoRenewSubscriptionsAsync();
                return Ok(subscriptions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting auto-renew subscriptions");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("order/{orderCode}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<UserSubscriptionDto>> GetSubscriptionByOrderCode(long orderCode)
        {
            try
            {
                var subscription = await _service.GetSubscriptionByOrderCodeAsync(orderCode);
                if (subscription == null)
                    return NotFound($"No subscription found with order code {orderCode}");

                return Ok(subscription);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting subscription by order code {OrderCode}", orderCode);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpPut("{subscriptionId}/cancel")]
        public async Task<ActionResult> CancelSubscription(int subscriptionId)
        {
            var accessResult = await CheckSubscriptionAccessAsync(subscriptionId);
            if (accessResult != null)
                return accessResult;

            try
            {
                var result = await _service.CancelSubscriptionAsync(subscriptionId);
                if (!result)
                    return BadRequest($"Unable to cancel subscription {subscriptionId}");

                return Ok(new { message = "Subscription cancelled successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error canceling subscription {SubscriptionId}", subscriptionId);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpPut("{subscriptionId}/renew")]
        public async Task<ActionResult> RenewSubscription(int subscriptionId, [FromBody] RenewSubscriptionRequest request)
        {
            var accessResult = await CheckSubscriptionAccessAsync(subscriptionId);
            if (accessResult != null)
                return accessResult;

            try
            {
                if (request.NewEndDate <= DateTime.UtcNow)
                    return BadRequest("New end date must be in the future");

                var result = await _service.RenewSubscriptionAsync(subscriptionId, request.NewEndDate);
                if (!result)
                    return BadRequest($"Unable to renew subscription {subscriptionId}");

                return Ok(new { message = "Subscription renewed successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error renewing subscription {SubscriptionId}", subscriptionId);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("status/{status}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserSubscriptionDto>>> GetSubscriptionsByStatus(string status)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(status))
                    return BadRequest("Status cannot be empty");

                var subscriptions = await _service.GetSubscriptionsByStatusAsync(status);
                return Ok(subscriptions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting subscriptions by status {Status}", status);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("date-range")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserSubscriptionDto>>> GetSubscriptionsByDateRange(
            [FromQuery] DateTime startDate,
            [FromQuery] DateTime endDate)
        {
            try
            {
                if (startDate > endDate)
                    return BadRequest("Start date cannot be after end date");

                var subscriptions = await _service.GetSubscriptionsByDateRangeAsync(startDate, endDate);
                return Ok(subscriptions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting subscriptions by date range {StartDate} - {EndDate}", startDate, endDate);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("revenue/total")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<decimal>> GetTotalRevenue()
        {
            try
            {
                var revenue = await _service.GetTotalRevenueAsync();
                return Ok(new { totalRevenue = revenue });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting total revenue");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("revenue/plan/{planId}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<decimal>> GetRevenueByPlan(int planId)
        {
            try
            {
                var revenue = await _service.GetRevenueByPlanAsync(planId);
                return Ok(new { planId, revenue });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting revenue for plan {PlanId}", planId);
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("count/active")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<int>> GetActiveSubscriptionCount()
        {
            try
            {
                var count = await _service.GetActiveSubscriptionCountAsync();
                return Ok(new { activeSubscriptionCount = count });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting active subscription count");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("stats/status")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Dictionary<string, int>>> GetSubscriptionStatsByStatus()
        {
            try
            {
                var stats = await _service.GetSubscriptionStatsByStatusAsync();
                return Ok(stats);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting subscription stats by status");
                return StatusCode(500, "Internal server error");
            }
        }

        [HttpGet("{subscriptionId}/details")]
        public async Task<ActionResult<UserSubscriptionDto>> GetSubscriptionWithDetails(int subscriptionId)
        {
            var accessResult = await CheckSubscriptionAccessAsync(subscriptionId);
            if (accessResult != null)
                return accessResult;

            try
            {
                var subscription = await _service.GetSubscriptionWithDetailsAsync(subscriptionId);
                if (subscription == null)
                    return NotFound($"Subscription {subscriptionId} not found");

                return Ok(subscription);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting subscription details for {SubscriptionId}", subscriptionId);
                return StatusCode(500, "Internal server error");
            }
        }
        [HttpGet("analytics/premium-rate")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetPremiumRate()
        {
            var result = await _service.GetPremiumRateStatsAsync();
            return Ok(result);
        }
        [HttpGet("quota")]
        public async Task<IActionResult> GetQuota()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var quota = await _service.GetUserQuotaAsync(int.Parse(userId));
            if (quota == null) return NotFound("No active subscription found.");

            return Ok(quota);
        }

        private bool CanAccessUser(int userId)
        {
            return User.IsInRole("Admin") ||
                (int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var currentUserId) &&
                 currentUserId == userId);
        }

        private async Task<ActionResult?> CheckSubscriptionAccessAsync(int subscriptionId)
        {
            var subscription = await _unitOfWork.UserSubscriptionRepository.GetByIdAsync(subscriptionId);
            if (subscription == null)
                return NotFound();

            if (User.IsInRole("Admin") || CanAccessUser(subscription.UserId ?? 0))
                return null;

            return Forbid();
        }
    }
}
