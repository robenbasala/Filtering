using Microsoft.AspNetCore.SignalR;

namespace Filtering.Api.Hubs;

public sealed class UpdatesHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var deviceId = Context.GetHttpContext()?.Request.Query["deviceId"].ToString();
        if (Guid.TryParse(deviceId, out var parsed))
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"device-{parsed}");
        }

        await base.OnConnectedAsync();
    }
}
