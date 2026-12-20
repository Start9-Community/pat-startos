# Pat

Pat is for licensed amateur radio operators: it sends and receives Winlink email under your callsign. You need a valid callsign, and a Winlink account for that callsign (Pat can create one for you).

## Documentation

- [Pat wiki home](https://github.com/la5nta/pat/wiki) ([source](https://raw.githubusercontent.com/wiki/la5nta/pat/Home.md)) — the upstream user guide's index.
- [The web GUI](https://github.com/la5nta/pat/wiki/The-web-GUI) ([source](https://raw.githubusercontent.com/wiki/la5nta/pat/The-web-GUI.md)) — composing, reading and connecting from Pat's web interface.
- [Direwolf / AGWPE](https://github.com/la5nta/pat/wiki/AX.25-with-Direwolf) ([source](https://raw.githubusercontent.com/wiki/la5nta/pat/AX.25-with-Direwolf.md)) — packet radio through Direwolf.
- [ARDOP](https://github.com/la5nta/pat/wiki/ARDOP) ([source](https://raw.githubusercontent.com/wiki/la5nta/pat/ARDOP.md)) — HF through an ARDOP modem.
- [VARA](https://github.com/la5nta/pat/wiki/VARA) ([source](https://raw.githubusercontent.com/wiki/la5nta/pat/VARA.md)) — HF and FM through a VARA modem.
- [Peer-to-Peer (P2P) messaging](<https://github.com/la5nta/pat/wiki/Peer-to-Peer-(P2P)-messaging>) ([source](<https://raw.githubusercontent.com/wiki/la5nta/pat/Peer-to-Peer-(P2P)-messaging.md>)) — exchanging mail directly with another station.
- [Rig control](https://github.com/la5nta/pat/wiki/Rig-control) ([source](https://raw.githubusercontent.com/wiki/la5nta/pat/Rig-control.md)) — setting the radio's frequency through Hamlib.

## What you get on StartOS

- **Web Interface**: Pat's own web interface, for writing and reading Winlink mail and connecting to gateways. Your browser asks for a username and password first, because Pat has no login of its own.
- **Telnet P2P**: an address where other Winlink stations can connect to you over the internet to exchange mail directly. It answers only after you turn it on in Pat's settings.

Your server has no radio of its own. Pat reaches one through a modem program running on a computer that is connected to the radio, over your network.

## Getting set up

1. Run **Set Password**. Copy the password now: it is not shown again. The username is always `admin`.
2. Start the service and open the **Web Interface**. Your browser asks for the username and password.
3. Pat opens its settings page. Enter your **Callsign** and your 6-character **Maidenhead Locator** (for example `IN80dk`).
4. If you have a Winlink account, enter its password under **Secure Login Password**. If you don't, Pat offers to create one for your callsign.
5. Click **Save**, then **Restart Now**.

You can now send and receive over the internet: in the web interface, choose **Connect**, pick the **telnet** transport and connect. Your mail goes through Winlink's servers.

## Connecting to a radio

Pat on your server talks to a modem program on another computer, over your network. In Pat's settings, every modem address starts out as `localhost`, which on StartOS means the Pat service itself, so replace it with the address of the computer running the modem:

- **Packet radio (AX.25) with Direwolf**: run Direwolf on the computer connected to the radio. In Pat's settings, under **Transports → AX.25**, choose the **AGWPE** engine, and set **AGWPE Address** to that computer's address and Direwolf's AGW port, for example `192.168.1.50:8000`. Make sure that computer's firewall lets the server reach that port.
- **ARDOP**: under **Transports → ARDOP**, set **TNC Address** to the computer running the ARDOP modem, for example `192.168.1.50:8515`.
- **VARA HF / VARA FM**: under **Transports → Vara HF** or **Vara FM**, set **Modem Address** to the computer running VARA.
- **Rig control**: run `rigctld` on the computer connected to the radio, and add it under **Rig Control → Hamlib rigs**, with that computer's address and port (`rigctld` uses 4532) as **Address/Port**.

Then connect from the web interface with that transport, to a Winlink gateway (RMS) in range or to another station.

## Using Pat

### Web interface

Pat's own web interface, the same as upstream: an inbox, a composer, Winlink forms, position reports, and a **Connect** dialog to send and fetch mail over any transport you have set up. Changes on the settings page take effect after you click **Restart Now**.

### Telnet P2P

To let other Winlink stations connect to you over the internet, open Pat's settings, go to **Transports → Telnet**, tick **Listen for inbound P2P traffic**, keep the listen address `:8774`, save and restart Pat. Give the other station the address shown on the **Telnet P2P** interface. These connections are not encrypted: amateur radio traffic must not be.

### Actions

- **Set Password** (named **Reset Password** once you have one): makes a new password for the web interface. Run it if you lose the password, or to lock someone out. The old password stops working immediately and Pat restarts, which ends any connection in progress.

### Your server's address

Pat connects to Winlink's servers itself, so they see your server's internet address. If you publish Pat through a tunnel to keep your home address private, send Pat's outbound traffic through that tunnel too. If you use the tunnel for another reason, there is nothing to change.

## Limitations

- **Radios and modems must be reachable over the network.** Devices plugged into the server itself (serial TNCs, PACTOR modems, USB sound cards, GPS receivers) can't be used. Run their software on another computer and point Pat at it.
