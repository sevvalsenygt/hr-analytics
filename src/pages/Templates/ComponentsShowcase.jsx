import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  Divider,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Slider,
  Switch,
  FormControlLabel,
  IconButton,
  Tabs,
  Tab,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Badge,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  ExpandMore as ExpandMoreIcon,
  Home as HomeIcon,
  Person as PersonIcon,
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  Search as SearchIcon,
  Send as SendIcon,
} from "@mui/icons-material";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function ComponentsShowcase() {
  const [tabValue, setTabValue] = useState(0);
  const [selectValue, setSelectValue] = useState("");
  const [sliderValue, setSliderValue] = useState(50);
  const [switchValue, setSwitchValue] = useState(false);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Paper
        sx={{
          p: 2,
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
          color: "white",
        }}
      >
        <Typography variant="h5">Component Showcase</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{
            backgroundColor: "white",
            color: "#2196F3",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.8)",
            },
          }}
        >
          Example Button
        </Button>
      </Paper>

      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}
      >
        <Tab label="Form Components" />
        <Tab label="Display Components" />
        <Tab label="Navigation Components" />
        <Tab label="Alert Components" />
      </Tabs>

      {/* Form Components Tab */}
      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Form Components
            </Typography>
            <Divider sx={{ mb: 3 }} />
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Text Fields
                </Typography>
                <Box sx={{ "& > :not(style)": { mb: 2 } }}>
                  <TextField
                    fullWidth
                    label="Standard"
                    variant="outlined"
                    placeholder="Type here"
                  />
                  <TextField
                    fullWidth
                    label="Filled"
                    variant="outlined"
                    defaultValue="Sample text"
                  />
                  <TextField
                    fullWidth
                    label="Error state"
                    variant="outlined"
                    error
                    helperText="Required field"
                  />
                  <TextField
                    fullWidth
                    label="Disabled state"
                    variant="outlined"
                    disabled
                    defaultValue="Not editable"
                  />
                  <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    variant="outlined"
                  />
                  <TextField
                    fullWidth
                    label="Multiline"
                    multiline
                    rows={3}
                    variant="outlined"
                    placeholder="Write a long text..."
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Selection Components
                </Typography>

                <FormControl fullWidth variant="outlined" sx={{ mb: 2 }}>
                  <InputLabel>Option</InputLabel>
                  <Select
                    value={selectValue}
                    onChange={(e) => setSelectValue(e.target.value)}
                    label="Option"
                  >
                    <MenuItem value="">
                      <em>Select</em>
                    </MenuItem>
                    <MenuItem value="option1">Option 1</MenuItem>
                    <MenuItem value="option2">Option 2</MenuItem>
                    <MenuItem value="option3">Option 3</MenuItem>
                  </Select>
                </FormControl>

                <Box sx={{ mb: 2 }}>
                  <Typography gutterBottom>Slider: {sliderValue}</Typography>
                  <Slider
                    value={sliderValue}
                    onChange={(e, newValue) => setSliderValue(newValue)}
                    aria-labelledby="continuous-slider"
                    valueLabelDisplay="auto"
                  />
                </Box>

                <FormControlLabel
                  control={
                    <Switch
                      checked={switchValue}
                      onChange={(e) => setSwitchValue(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Switch"
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Buttons
                </Typography>
                <Box sx={{ "& > :not(style)": { m: 1 } }}>
                  <Button variant="contained">Standard</Button>
                  <Button variant="contained" color="primary">
                    Primary
                  </Button>
                  <Button variant="contained" color="secondary">
                    Secondary
                  </Button>
                  <Button variant="contained" color="success">
                    Success
                  </Button>
                  <Button variant="contained" color="error">
                    Error
                  </Button>
                  <Button variant="contained" color="warning">
                    Warning
                  </Button>
                  <Button variant="contained" color="info">
                    Info
                  </Button>
                  <Button variant="outlined">Outlined</Button>
                  <Button variant="text">Text</Button>
                  <Button variant="contained" disabled>
                    Disabled
                  </Button>
                  <Button variant="contained" startIcon={<AddIcon />}>
                    Icon
                  </Button>
                  <IconButton color="primary" aria-label="add">
                    <AddIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Display Components Tab */}
      <TabPanel value={tabValue} index={1}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Display Components
            </Typography>
            <Divider sx={{ mb: 3 }} />
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Chips
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  <Chip label="Standard" />
                  <Chip label="Primary" color="primary" />
                  <Chip label="Secondary" color="secondary" />
                  <Chip label="Success" color="success" />
                  <Chip label="Error" color="error" />
                  <Chip label="Warning" color="warning" />
                  <Chip label="Info" color="info" />
                  <Chip label="Outlined" variant="outlined" />
                  <Chip label="Deletable" onDelete={() => {}} />
                  <Chip label="Clickable" onClick={() => {}} />
                  <Chip
                    avatar={<PersonIcon />}
                    label="Icon"
                    variant="outlined"
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Badges
                </Typography>
                <Box sx={{ "& > :not(style)": { m: 2 } }}>
                  <Badge badgeContent={4} color="primary">
                    <NotificationsIcon />
                  </Badge>
                  <Badge badgeContent={100} color="secondary" max={99}>
                    <MailIcon />
                  </Badge>
                  <Badge color="success" variant="dot">
                    <PersonIcon />
                  </Badge>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Typography
                </Typography>
                <Typography variant="h1">Heading 1</Typography>
                <Typography variant="h2">Heading 2</Typography>
                <Typography variant="h3">Heading 3</Typography>
                <Typography variant="h4">Heading 4</Typography>
                <Typography variant="h5">Heading 5</Typography>
                <Typography variant="h6">Heading 6</Typography>
                <Typography variant="subtitle1">Subheading 1</Typography>
                <Typography variant="subtitle2">Subheading 2</Typography>
                <Typography variant="body1">
                  Body 1. Lorem ipsum dolor sit amet, consectetur adipiscing
                  elit.
                </Typography>
                <Typography variant="body2">
                  Body 2. Lorem ipsum dolor sit amet, consectetur adipiscing
                  elit.
                </Typography>
                <Typography variant="button" display="block">
                  BUTTON TEXT
                </Typography>
                <Typography variant="caption" display="block">
                  Caption text
                </Typography>
                <Typography variant="overline" display="block">
                  OVERLINE TEXT
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Navigation Components Tab */}
      <TabPanel value={tabValue} index={2}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Navigation Components
            </Typography>
            <Divider sx={{ mb: 3 }} />
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Tabs
                </Typography>
                <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                  <Tabs value={0} aria-label="basic tabs example">
                    <Tab label="Tab 1" />
                    <Tab label="Tab 2" />
                    <Tab label="Tab 3" />
                  </Tabs>
                </Box>
                <Box sx={{ p: 2 }}>
                  <Typography>
                    Selected tab's content appears here.
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Accordion
                </Typography>
                <Accordion>
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1a-content"
                    id="panel1a-header"
                  >
                    <Typography>Accordion 1</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                      Suspendisse malesuada lacus ex, sit amet blandit leo
                      lobortis eget.
                    </Typography>
                  </AccordionDetails>
                </Accordion>
                <Accordion>
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel2a-content"
                    id="panel2a-header"
                  >
                    <Typography>Accordion 2</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                      Suspendisse malesuada lacus ex, sit amet blandit leo
                      lobortis eget.
                    </Typography>
                  </AccordionDetails>
                </Accordion>
                <Accordion disabled>
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel3a-content"
                    id="panel3a-header"
                  >
                    <Typography>Disabled Accordion</Typography>
                  </AccordionSummary>
                </Accordion>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  List
                </Typography>
                <List component="nav" aria-label="main mailbox folders">
                  <ListItem disablePadding>
                    <ListItemButton>
                      <ListItemIcon>
                        <HomeIcon />
                      </ListItemIcon>
                      <ListItemText primary="Home" />
                    </ListItemButton>
                  </ListItem>
                  <ListItem disablePadding>
                    <ListItemButton>
                      <ListItemIcon>
                        <PersonIcon />
                      </ListItemIcon>
                      <ListItemText primary="Profile" />
                    </ListItemButton>
                  </ListItem>
                  <ListItem disablePadding>
                    <ListItemButton>
                      <ListItemIcon>
                        <SettingsIcon />
                      </ListItemIcon>
                      <ListItemText primary="Settings" />
                    </ListItemButton>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Alert Components Tab */}
      <TabPanel value={tabValue} index={3}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Alert Components
            </Typography>
            <Divider sx={{ mb: 3 }} />
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Alerts
                </Typography>
                <Alert severity="error" sx={{ mb: 2 }}>
                  This is an error alert — check it out!
                </Alert>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  This is a warning alert — check it out!
                </Alert>
                <Alert severity="info" sx={{ mb: 2 }}>
                  This is an info alert — check it out!
                </Alert>
                <Alert severity="success" sx={{ mb: 2 }}>
                  This is a success alert — check it out!
                </Alert>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom>
                  Tips
                </Typography>
                <Box sx={{ "& > :not(style)": { m: 1 } }}>
                  <Tooltip title="Add">
                    <IconButton>
                      <AddIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Search">
                    <IconButton>
                      <SearchIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Send">
                    <IconButton>
                      <SendIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>
    </Box>
  );
}

// Extra icon for badge example
function MailIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="24"
      viewBox="0 0 24 24"
      width="24"
    >
      <path d="M0 0h24v24H0z" fill="none" />
      <path
        d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
        fill="currentColor"
      />
    </svg>
  );
}
