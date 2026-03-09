import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Avatar,
  Box,
} from "@mui/material";
import { Notifications as NotificationsIcon } from "@mui/icons-material";

const Header = () => {
  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: "background.paper",
        color: "text.primary",
        boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
      }}
    >
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Mülakat Yönetim Sistemi
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <IconButton>
            <NotificationsIcon />
          </IconButton>
          <Avatar sx={{ bgcolor: "primary.main" }}>AK</Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
